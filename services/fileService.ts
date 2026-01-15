
import { db, storage } from './firebase';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { FileRecord } from '../types';

export const fileService = {
  
  uploadFile: async (file: File, uid: string): Promise<FileRecord> => {
    try {
      // 1. Upload to Firebase Storage
      // Path updated to organize uploads into a "proposal files" subfolder as requested
      const storagePath = `user_uploads/${uid}/proposal files/${file.name}`;
      const storageRef = ref(storage, storagePath);
      
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);

      // 2. Add Metadata to Firestore
      const fileData: Omit<FileRecord, 'id'> = {
        name: file.name,
        url: downloadURL,
        path: storagePath,
        size: file.size,
        type: file.type,
        createdAt: new Date().toISOString(),
        notes: '',
        aiSummary: ''
      };

      const docRef = await addDoc(collection(db, 'users', uid, 'files'), fileData);

      return {
        id: docRef.id,
        ...fileData
      };
    } catch (error) {
      console.error("File Upload Error:", error);
      throw error;
    }
  },

  getUserFiles: async (uid: string): Promise<FileRecord[]> => {
    try {
      const q = query(collection(db, 'users', uid, 'files'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      const files: FileRecord[] = [];
      querySnapshot.forEach((doc) => {
        files.push({ id: doc.id, ...doc.data() } as FileRecord);
      });
      
      return files;
    } catch (error) {
      console.error("Get Files Error:", error);
      throw error;
    }
  },

  deleteFile: async (fileId: string, filePath: string, uid: string): Promise<void> => {
    try {
      // 1. Delete from Storage
      const storageRef = ref(storage, filePath);
      await deleteObject(storageRef);

      // 2. Delete from Firestore
      await deleteDoc(doc(db, 'users', uid, 'files', fileId));
    } catch (error) {
      console.error("Delete File Error:", error);
      throw error;
    }
  },

  updateFileMetadata: async (uid: string, fileId: string, data: Partial<FileRecord>): Promise<void> => {
    try {
      const docRef = doc(db, 'users', uid, 'files', fileId);
      await updateDoc(docRef, data);
    } catch (error) {
      console.error("Update File Error:", error);
      throw error;
    }
  }
};
