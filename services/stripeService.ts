
import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  doc, 
  query, 
  orderBy, 
  limit, 
  getDocs, 
  updateDoc, 
  serverTimestamp,
  getDoc 
} from 'firebase/firestore';
import { PaymentRecord } from '../types';

export const stripeService = {
  /**
   * Creates a checkout session by adding a document to the user's checkout_sessions subcollection.
   */
  createCheckoutSession: async (uid: string, priceId: string): Promise<void> => {
    try {
      const checkoutSessionsRef = collection(db, 'customers', uid, 'checkout_sessions');
      const baseUrl = window.location.origin;
      
      const payload = {
        price: priceId,
        mode: 'subscription',
        success_url: `${baseUrl}?payment=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}?payment=failure`,
        client_reference_id: uid,
      };

      const docRef = await addDoc(checkoutSessionsRef, payload);

      return new Promise((resolve, reject) => {
        const unsubscribe = onSnapshot(docRef, (snap) => {
          const data = snap.data();
          if (data?.url) {
            unsubscribe();
            window.location.assign(data.url);
            resolve();
          } else if (data?.error) {
            unsubscribe();
            const rawMessage = data.error.message || '';
            
            // Specifically identify the "live charges" error to provide better DX
            if (rawMessage.includes('cannot currently make live charges')) {
              reject(new Error('STRIPE_ACCOUNT_NOT_ACTIVE: Your Stripe account is not fully activated for live payments. Please complete your account onboarding in the Stripe Dashboard or use a Test Mode API key in the extension settings.'));
            } else {
              reject(new Error(rawMessage || 'The payment processor encountered an error.'));
            }
          }
        });
        
        // Increased timeout for slow cold starts on Firebase functions
        setTimeout(() => {
          unsubscribe();
          reject(new Error('TIMEOUT: Payment gateway response timed out. Ensure the "Run Payments with Stripe" extension is configured correctly in your Firebase project.'));
        }, 30000);
      });
    } catch (error: any) {
      console.error('Stripe Checkout Error:', error);
      throw error;
    }
  },

  /**
   * Syncs the latest payment from Stripe Firebase Extension subcollection to the user profile.
   */
  syncLatestPayment: async (uid: string): Promise<string | null> => {
    try {
      const paymentsRef = collection(db, 'customers', uid, 'payments');
      const q = query(paymentsRef, orderBy('created', 'desc'), limit(1));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const latestPayment = querySnapshot.docs[0];
        const paymentId = latestPayment.id;

        const userRef = doc(db, 'users', uid);
        await updateDoc(userRef, {
          paymentId: paymentId,
          paymentStatus: 'paid',
          paymentUpdatedAt: serverTimestamp()
        });

        return paymentId;
      }
      return null;
    } catch (error) {
      console.error("Error syncing latest payment:", error);
      return null;
    }
  },

  /**
   * Fetches the detailed payment record from the Stripe extension subcollection.
   */
  getPaymentRecord: async (uid: string, paymentId: string): Promise<PaymentRecord | null> => {
    try {
      const paymentRef = doc(db, 'customers', uid, 'payments', paymentId);
      const paymentSnap = await getDoc(paymentRef);
      
      if (paymentSnap.exists()) {
        const data = paymentSnap.data();
        return {
          id: paymentSnap.id,
          amount: data.amount / 100,
          currency: data.currency,
          status: data.status,
          created: data.created,
          payment_method_types: data.payment_method_types || [],
          receipt_url: data.receipt_url,
          invoice: data.invoice
        } as PaymentRecord;
      }
      return null;
    } catch (error) {
      console.error("Error fetching payment record:", error);
      return null;
    }
  }
};
