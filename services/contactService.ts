
import { db } from './firebase';
import { collection, doc, setDoc, getDocs, updateDoc, query, orderBy } from 'firebase/firestore';
import { Lead, LeadStatus } from '../types';

export const contactService = {
  
  // Save a new contact to the user's subcollection
  saveContact: async (userId: string, lead: Lead): Promise<void> => {
    try {
      const docRef = doc(db, 'users', userId, 'contacts', lead.id);
      await setDoc(docRef, lead);
    } catch (error) {
      console.error("Error saving contact:", error);
      throw error;
    }
  },

  // Fetch all contacts for a user
  getUserContacts: async (userId: string): Promise<Lead[]> => {
    try {
      const contactsRef = collection(db, 'users', userId, 'contacts');
      const q = query(contactsRef, orderBy('addedAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      const leads: Lead[] = [];
      querySnapshot.forEach((doc) => {
        leads.push(doc.data() as Lead);
      });
      
      return leads;
    } catch (error) {
      console.error("Error fetching contacts:", error);
      return [];
    }
  },

  // Update a contact with partial data
  updateContact: async (userId: string, leadId: string, updates: Partial<Lead>): Promise<void> => {
    try {
      const docRef = doc(db, 'users', userId, 'contacts', leadId);
      await updateDoc(docRef, updates);
    } catch (error) {
      console.error("Error updating contact:", error);
      throw error;
    }
  },

  // Update the status of a specific contact (legacy support)
  updateContactStatus: async (userId: string, leadId: string, status: LeadStatus): Promise<void> => {
    try {
      const docRef = doc(db, 'users', userId, 'contacts', leadId);
      await updateDoc(docRef, { status });
    } catch (error) {
      console.error("Error updating contact status:", error);
      throw error;
    }
  }
};