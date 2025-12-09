import { User, GoogleOAuthToken, WorkspaceConnection } from '../types';
import { auth, db } from './firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile, 
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  deleteUser,
  sendEmailVerification
} from "firebase/auth";
import { doc, setDoc, getDoc, updateDoc, deleteDoc } from "firebase/firestore";

const GOOGLE_CLIENT_ID = '73607636454-s0rs5dovu5e4aate1j6sel22tti5aju4.apps.googleusercontent.com';
const STORAGE_KEY_USER = 'call2proposal_user';
const STORAGE_KEY_TOKEN = 'call2proposal_token';

// Scopes required for the app functionality
const REQUIRED_SCOPES = [
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/documents',
  'https://www.googleapis.com/auth/presentations',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/spreadsheets',
  'openid',
  'email',
  'profile'
];

export const authService = {
  // Check if a user session exists (either from localStorage or Firebase state if we were listening)
  // For consistency with existing app structure, we rely on the localStorage user object which we update on login
  getCurrentUser: (): User | null => {
    const storedUser = localStorage.getItem(STORAGE_KEY_USER);
    if (storedUser) {
      try {
        return JSON.parse(storedUser);
      } catch (e) {
        console.error("Failed to parse stored user", e);
        localStorage.removeItem(STORAGE_KEY_USER);
      }
    }
    return null;
  },

  // Check if workspace is connected (valid token exists)
  getWorkspaceConnection: (): WorkspaceConnection => {
    const tokenStr = localStorage.getItem(STORAGE_KEY_TOKEN);
    if (!tokenStr) {
      return {
        isConnected: false,
        scopes: [],
        services: { calendar: false, docs: false, slides: false, drive: false, gmail: false, sheets: false }
      };
    }

    try {
      const token: GoogleOAuthToken & { expiry_timestamp: number } = JSON.parse(tokenStr);
      const isExpired = Date.now() > token.expiry_timestamp;
      
      if (isExpired) {
        return {
          isConnected: false,
          scopes: [],
          services: { calendar: false, docs: false, slides: false, drive: false, gmail: false, sheets: false }
        };
      }

      const scopes = token.scope.split(' ');
      return {
        isConnected: true,
        scopes: scopes,
        lastSynced: new Date().toISOString(),
        services: {
          calendar: scopes.some(s => s.includes('calendar')),
          docs: scopes.some(s => s.includes('documents')),
          slides: scopes.some(s => s.includes('presentations')),
          drive: scopes.some(s => s.includes('drive')),
          gmail: scopes.some(s => s.includes('gmail')),
          sheets: scopes.some(s => s.includes('spreadsheets'))
        }
      };

    } catch (e) {
      return {
        isConnected: false,
        scopes: [],
        services: { calendar: false, docs: false, slides: false, drive: false, gmail: false, sheets: false }
      };
    }
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_TOKEN);
    auth.signOut();
  },

  // --- FIREBASE AUTH & FIRESTORE METHODS ---

  // Helper to sync user to Firestore
  saveUserToFirestore: async (user: User) => {
    try {
      const userRef = doc(db, "users", user.id);
      await setDoc(userRef, {
        name: user.name,
        email: user.email,
        photoURL: user.avatar,
        photoFileName: user.photoFileName || null
      }, { merge: true });
    } catch (e) {
      console.error("Error saving user to Firestore:", e);
    }
  },

  // Helper to get user from Firestore
  getUserFromFirestore: async (uid: string): Promise<any | null> => {
    try {
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        return userSnap.data();
      }
      return null;
    } catch (e) {
      console.error("Error fetching user from Firestore:", e);
      return null;
    }
  },

  registerEmail: async (name: string, email: string, pass: string, photoFile?: File): Promise<User> => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      const firebaseUser = userCredential.user;
      
      const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=00E8FF&color=070B12&bold=true`;

      // Update Auth Profile
      await updateProfile(firebaseUser, {
        displayName: name,
        photoURL: avatarUrl
      });

      // Send Verification
      await sendEmailVerification(firebaseUser);

      const user: User = {
        id: firebaseUser.uid,
        name: name,
        email: firebaseUser.email || email,
        avatar: avatarUrl,
        photoFileName: photoFile ? photoFile.name : undefined
      };

      // Save to Firestore
      await authService.saveUserToFirestore(user);

      // Sign out to enforce verification flow
      await signOut(auth);

      return user;
    } catch (error: any) {
      console.error("Firebase Register Error:", error);
      throw error;
    }
  },

  loginEmail: async (email: string, pass: string): Promise<User> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, pass);
      const firebaseUser = userCredential.user;

      if (!firebaseUser.emailVerified) {
        throw { code: 'auth/email-not-verified' };
      }

      // Check Firestore for existing record
      let firestoreData = await authService.getUserFromFirestore(firebaseUser.uid);
      
      const user: User = {
        id: firebaseUser.uid,
        name: firestoreData?.name || firebaseUser.displayName || email.split('@')[0],
        email: firebaseUser.email || email,
        avatar: firestoreData?.photoURL || firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(firebaseUser.email || 'User')}&background=00E8FF&color=070B12&bold=true`,
        photoFileName: firestoreData?.photoFileName
      };

      // If missing in Firestore (legacy or sync issue), create it
      if (!firestoreData) {
        await authService.saveUserToFirestore(user);
      }

      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
      return user;
    } catch (error: any) {
      console.error("Firebase Login Error:", error);
      throw error;
    }
  },

  loginWithGoogle: async (): Promise<User> => {
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const firebaseUser = userCredential.user;

      // Check Firestore for existing record
      let firestoreData = await authService.getUserFromFirestore(firebaseUser.uid);

      const user: User = {
        id: firebaseUser.uid,
        name: firestoreData?.name || firebaseUser.displayName || 'Google User',
        email: firebaseUser.email || '',
        avatar: firestoreData?.photoURL || firebaseUser.photoURL || '',
        photoFileName: firestoreData?.photoFileName
      };

      // If user logs in and isn't in DB, add them
      if (!firestoreData) {
        await authService.saveUserToFirestore(user);
      }

      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
      return user;
    } catch (error) {
      console.error("Google Login Error:", error);
      throw error;
    }
  },

  updateUserProfile: async (uid: string, name: string, photoURL?: string): Promise<User> => {
    try {
      if (!auth.currentUser) throw new Error("No authenticated user");
      
      // Update Firebase Auth
      await updateProfile(auth.currentUser, {
        displayName: name,
        photoURL: photoURL || auth.currentUser.photoURL
      });

      // Update Firestore
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, {
        name: name,
        ...(photoURL ? { photoURL } : {})
      });

      // Return updated user object
      const updatedUser: User = {
        id: uid,
        name: name,
        email: auth.currentUser.email || '',
        avatar: photoURL || auth.currentUser.photoURL || '',
        photoFileName: (await authService.getUserFromFirestore(uid))?.photoFileName
      };
      
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(updatedUser));
      return updatedUser;

    } catch (error) {
      console.error("Update Profile Error:", error);
      throw error;
    }
  },

  deleteUserAccount: async (): Promise<void> => {
    try {
      if (!auth.currentUser) throw new Error("No authenticated user");
      const uid = auth.currentUser.uid;

      // Delete from Firestore
      await deleteDoc(doc(db, "users", uid));

      // Delete from Auth
      await deleteUser(auth.currentUser);

      // Clean local storage
      localStorage.removeItem(STORAGE_KEY_USER);
      localStorage.removeItem(STORAGE_KEY_TOKEN);
    } catch (error) {
      console.error("Delete Account Error:", error);
      throw error;
    }
  },

  resetPassword: async (email: string): Promise<void> => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      console.error("Firebase Password Reset Error:", error);
      throw error;
    }
  },

  // Mock Login for fallback/demo
  loginMock: (): User => {
    const user: User = {
      id: 'demo-user',
      name: 'Demo Admin',
      email: 'admin@call2proposal.ai',
      avatar: 'https://ui-avatars.com/api/?name=Demo+Admin&background=00E8FF&color=070B12&bold=true'
    };
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    return user;
  },

  // Initiate the OAuth 2.0 Token Flow (Workspace Permissions)
  connectWorkspace: (callback: (status: WorkspaceConnection) => void) => {
    if (!window.google) {
       // Mock for Demo Mode
       authService.connectWorkspaceMock(callback);
       return;
    }

    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: REQUIRED_SCOPES.join(' '),
        prompt: 'consent', // Force consent screen for permissions
        callback: (tokenResponse: GoogleOAuthToken & { error?: any }) => {
          if (tokenResponse.error) {
             console.error("OAuth Error:", tokenResponse.error);
             return;
          }

          if (tokenResponse.access_token) {
            // Store token with local expiry timestamp (expires_in is in seconds)
            const expiry_timestamp = Date.now() + (tokenResponse.expires_in * 1000);
            const storedToken = { ...tokenResponse, expiry_timestamp };
            
            localStorage.setItem(STORAGE_KEY_TOKEN, JSON.stringify(storedToken));
            
            const connection = authService.getWorkspaceConnection();
            callback(connection);
          }
        },
      });

      // Request access token (triggers popup)
      tokenClient.requestAccessToken();
    } catch (e) {
      console.error("OAuth Init Error:", e);
    }
  },

  connectWorkspaceMock: (callback: (status: WorkspaceConnection) => void) => {
      // Mock successful connection for Demo Mode
      setTimeout(() => {
        const mockToken = {
           access_token: 'mock-token',
           expires_in: 3600,
           scope: REQUIRED_SCOPES.join(' '),
           token_type: 'Bearer',
           expiry_timestamp: Date.now() + 3600000
        };
        localStorage.setItem(STORAGE_KEY_TOKEN, JSON.stringify(mockToken));
        callback(authService.getWorkspaceConnection());
      }, 1000);
  }
};