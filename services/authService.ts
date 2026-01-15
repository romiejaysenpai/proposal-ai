import { User, GoogleOAuthToken, WorkspaceConnection, SubscriptionInfo, SubscriptionPlan } from '../types';
import { auth, db, storage } from './firebase';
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
import { doc, setDoc, getDoc, deleteDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

const GOOGLE_CLIENT_ID = '73607636454-s0rs5dovu5e4aate1j6sel22tti5aju4.apps.googleusercontent.com';
const STORAGE_KEY_USER = 'call2proposal_user';
const STORAGE_KEY_TOKEN = 'call2proposal_token';

/**
 * STRATEGY: 100% VERIFICATION-FREE
 * Removed ALL Sensitive and Restricted scopes.
 * By only requesting basic profile/email, the "Unverified App" screen is bypassed.
 */
const REQUIRED_SCOPES = [
  'openid',
  'email',
  'profile'
];

export const authService = {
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

  getWorkspaceConnection: (): WorkspaceConnection => {
    // We return a simplified state now since specific service sync is handled by backend/manually
    const tokenStr = localStorage.getItem(STORAGE_KEY_TOKEN);
    if (!tokenStr) {
      return {
        isConnected: false,
        scopes: [],
        services: { calendar: false, docs: false, slides: false, drive: false, gmail: false, sheets: false }
      };
    }

    return {
      isConnected: true,
      scopes: REQUIRED_SCOPES,
      lastSynced: new Date().toISOString(),
      services: { calendar: false, docs: false, slides: false, drive: false, gmail: false, sheets: false }
    };
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_TOKEN);
    auth.signOut();
  },

  forceLogoutAndReset: async () => {
    localStorage.clear();
    await auth.signOut();
    window.location.reload();
  },

  saveUserToFirestore: async (user: User) => {
    try {
      const userRef = doc(db, "users", user.id);
      const dataToSave: any = {
        name: user.name,
        email: user.email,
        photoURL: user.avatar,
        photoFileName: user.photoFileName || null
      };
      
      if (user.subscription) {
        dataToSave.subscription = user.subscription;
      }
      
      await setDoc(userRef, dataToSave, { merge: true });
    } catch (e) {
      console.error("Error saving user to Firestore:", e);
    }
  },

  updateUserSubscription: async (uid: string, subscription: SubscriptionInfo) => {
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, { subscription });
    } catch (e) {
      console.error("Error updating subscription in Firestore:", e);
      throw e;
    }
  },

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

  syncUserFromFirestore: async (uid: string): Promise<User | null> => {
    try {
      const firestoreData = await authService.getUserFromFirestore(uid);
      if (!firestoreData) return null;

      const user: User = {
        id: uid,
        name: firestoreData.name || 'User',
        email: firestoreData.email,
        avatar: firestoreData.photoURL || '',
        photoFileName: firestoreData.photoFileName,
        subscription: firestoreData.subscription || undefined
      };
      
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
      return user;
    } catch (e) {
      console.error("Sync Error:", e);
      return null;
    }
  },

  registerEmail: async (name: string, email: string, pass: string, photoFile?: File): Promise<User> => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      const firebaseUser = userCredential.user;
      
      const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=00E8FF&color=070B12&bold=true`;

      await updateProfile(firebaseUser, {
        displayName: name,
        photoURL: avatarUrl
      });

      await sendEmailVerification(firebaseUser);

      const user: User = {
        id: firebaseUser.uid,
        name: name,
        email: firebaseUser.email || email,
        avatar: avatarUrl,
        photoFileName: photoFile ? photoFile.name : undefined,
        subscription: {
          plan: SubscriptionPlan.STARTER,
          proposalsUsed: 0,
          proposalsLimit: 1,
          renewalDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString()
        }
      };

      await authService.saveUserToFirestore(user);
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

      let firestoreData = await authService.getUserFromFirestore(firebaseUser.uid);
      
      const user: User = {
        id: firebaseUser.uid,
        name: firestoreData?.name || firebaseUser.displayName || email.split('@')[0],
        email: firebaseUser.email || email,
        avatar: firestoreData?.photoURL || firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(firebaseUser.email || 'User')}&background=00E8FF&color=070B12&bold=true`,
        photoFileName: firestoreData?.photoFileName,
        subscription: firestoreData?.subscription
      };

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

      let firestoreData = await authService.getUserFromFirestore(firebaseUser.uid);

      const user: User = {
        id: firebaseUser.uid,
        name: firestoreData?.name || firebaseUser.displayName || 'Google User',
        email: firebaseUser.email || '',
        avatar: firestoreData?.photoURL || firebaseUser.photoURL || '',
        photoFileName: firestoreData?.photoFileName,
        subscription: firestoreData?.subscription
      };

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

  uploadProfilePhoto: async (uid: string, file: File): Promise<string> => {
    try {
      const storageRef = ref(storage, `profile_photos/${uid}/${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      return await getDownloadURL(snapshot.ref);
    } catch (e) {
      console.error("Error uploading profile photo:", e);
      throw e;
    }
  },

  updateUserProfile: async (uid: string, name: string, photoURL?: string, photoFileName?: string): Promise<User> => {
    try {
      let currentUser = auth.currentUser;
      
      if (!currentUser) {
         for (let i = 0; i < 10; i++) {
            if (auth.currentUser) {
               currentUser = auth.currentUser;
               break;
            }
            await new Promise(r => setTimeout(r, 200));
         }
      }

      if (!currentUser) {
        if (uid === 'demo-user' || uid.startsWith('demo-')) {
          const mockUser: User = {
             id: uid,
             name,
             email: 'admin@call2proposal.ai',
             avatar: photoURL || 'https://ui-avatars.com/api/?name=Demo+Admin&background=00E8FF&color=070B12&bold=true',
             photoFileName
          };
          localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(mockUser));
          return mockUser;
        }
        throw new Error("Authenticating... please try again in a moment.");
      }
      
      await updateProfile(currentUser, {
        displayName: name,
        photoURL: photoURL || currentUser.photoURL
      });

      const firestoreData = await authService.getUserFromFirestore(uid);
      const user: User = {
        id: uid,
        name: name,
        email: currentUser.email || '',
        avatar: photoURL || currentUser.photoURL || '',
        photoFileName: photoFileName,
        subscription: firestoreData?.subscription
      };
      
      await authService.saveUserToFirestore(user);
      const updatedUser = await authService.syncUserFromFirestore(uid);
      
      if (updatedUser) {
        return updatedUser;
      }
      
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
      return user;

    } catch (error) {
      console.error("Update Profile Error:", error);
      throw error;
    }
  },

  deleteUserAccount: async (): Promise<void> => {
    try {
      if (!auth.currentUser) throw new Error("No authenticated user");
      const uid = auth.currentUser.uid;
      await deleteDoc(doc(db, "users", uid));
      await deleteUser(auth.currentUser);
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

  loginMock: (): User => {
    const user: User = {
      id: 'demo-user',
      name: 'Demo Admin',
      email: 'admin@call2proposal.ai',
      avatar: 'https://ui-avatars.com/api/?name=Demo+Admin&background=00E8FF&color=070B12&bold=true',
      subscription: {
        plan: SubscriptionPlan.STARTER,
        proposalsUsed: 0,
        proposalsLimit: 1,
        renewalDate: new Date().toISOString()
      }
    };
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    return user;
  },

  connectWorkspace: (callback: (status: WorkspaceConnection) => void) => {
    if (!window.google) {
       authService.connectWorkspaceMock(callback);
       return;
    }

    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: REQUIRED_SCOPES.join(' '),
        prompt: 'consent', 
        callback: (tokenResponse: GoogleOAuthToken & { error?: any }) => {
          if (tokenResponse.error) {
             console.error("OAuth Error:", tokenResponse.error);
             return;
          }

          if (tokenResponse.access_token) {
            const expiry_timestamp = Date.now() + (tokenResponse.expires_in * 1000);
            const storedToken = { ...tokenResponse, expiry_timestamp };
            localStorage.setItem(STORAGE_KEY_TOKEN, JSON.stringify(storedToken));
            const connection = authService.getWorkspaceConnection();
            callback(connection);
          }
        },
      });

      tokenClient.requestAccessToken();
    } catch (e) {
      console.error("OAuth Init Error:", e);
    }
  },

  connectWorkspaceMock: (callback: (status: WorkspaceConnection) => void) => {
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