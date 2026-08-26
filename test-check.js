import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

const app = initializeApp({
  apiKey: "AIzaSyAC9s8hGPONYyE5lYpW83trnkGNrnaXlVA",
  authDomain: "sign-5b66b.firebaseapp.com",
  projectId: "sign-5b66b"
});
const db = getFirestore(app);

async function check() {
  const users = await getDocs(collection(db, 'users'));
  let hasPassword = 0;
  users.forEach(doc => {
    if (doc.data().password) hasPassword++;
  });
  console.log(`Total users: ${users.size}, Users with password: ${hasPassword}`);
  process.exit(0);
}
check();
