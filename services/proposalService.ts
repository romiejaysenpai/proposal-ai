
import { db, storage } from './firebase';
import { collection, doc, setDoc, getDocs, updateDoc, query, orderBy } from 'firebase/firestore';
import { ref, uploadString } from 'firebase/storage';
import { Proposal, ProposalStatus } from '../types';

export const proposalService = {
  
  saveProposal: async (userId: string, proposal: Proposal): Promise<void> => {
    try {
      // 1. Save to Firestore (Database)
      const docRef = doc(db, 'users', userId, 'proposals', proposal.id);
      await setDoc(docRef, proposal);

      // 2. Backup to Storage
      try {
        const storagePath = `users/${userId}/proposals/${proposal.id}/proposal.json`;
        const storageRef = ref(storage, storagePath);
        const fileContent = JSON.stringify(proposal, null, 2);
        await uploadString(storageRef, fileContent, 'raw', { contentType: 'application/json' });
      } catch (sErr) {
        console.warn("Storage Backup Failed (Non-critical):", sErr);
      }
    } catch (error: any) {
      console.error("Firestore Save Error Details:", error);
      // Re-throw so the App.tsx catch block can handle the 'permission' error message
      throw error;
    }
  },

  getUserProposals: async (userId: string): Promise<Proposal[]> => {
    try {
      const proposalsRef = collection(db, 'users', userId, 'proposals');
      const q = query(proposalsRef, orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      const proposals: Proposal[] = [];
      querySnapshot.forEach((doc) => {
        proposals.push(doc.data() as Proposal);
      });
      
      return proposals;
    } catch (error) {
      console.error("Error fetching proposals:", error);
      return [];
    }
  },

  updateProposalStatus: async (userId: string, proposalId: string, status: ProposalStatus): Promise<void> => {
    try {
      const docRef = doc(db, 'users', userId, 'proposals', proposalId);
      await updateDoc(docRef, { status });
    } catch (error) {
      console.error("Error updating proposal status:", error);
      throw error;
    }
  }
};
