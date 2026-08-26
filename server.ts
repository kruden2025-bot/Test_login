import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import cron from "node-cron";
import { db } from "./src/firebase.js";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Auto check-out job running every minute for testing, or at 17:00?
  // Let's set it to run at 17:00 every day
  // Since time zones can be tricky in the container, it's safer to configure it or run every minute checking time
  // "0 17 * * *" is 17:00
  cron.schedule("0 17 * * *", async () => {
    console.log("Running auto check-out job at 17:00 (Asia/Bangkok)...");
    try {
      const now = new Date();
      const bangkokTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Bangkok" }));
      const year = bangkokTime.getFullYear();
      const month = String(bangkokTime.getMonth() + 1).padStart(2, '0');
      const day = String(bangkokTime.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      const q = query(
        collection(db, "attendance"),
        where("date", "==", dateStr)
      );
      const querySnapshot = await getDocs(q);
      
      const updatePromises: Promise<void>[] = [];
      querySnapshot.forEach((document) => {
        const data = document.data();
        if (!data.timestampOut) {
          console.log(`Auto checking out user ${data.uid} for date ${dateStr}`);
          updatePromises.push(
            updateDoc(doc(db, "attendance", document.id), {
              timestampOut: now.getTime(),
              autoCheckedOut: true
            })
          );
        }
      });
      
      await Promise.all(updatePromises);
      console.log(`Successfully auto checked out ${updatePromises.length} users.`);
    } catch (error) {
      console.error("Error in auto check-out job:", error);
    }
  }, {
    timezone: "Asia/Bangkok"
  });

  // API route to manually trigger the job for testing/demo
  app.post("/api/trigger-checkout", async (req, res) => {
    console.log("Manual trigger for auto check-out...");
    try {
      const now = new Date();
      // Bangkok timezone date
      const bangkokTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Bangkok" }));
      const year = bangkokTime.getFullYear();
      const month = String(bangkokTime.getMonth() + 1).padStart(2, '0');
      const day = String(bangkokTime.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      const q = query(
        collection(db, "attendance"),
        where("date", "==", dateStr)
      );
      const querySnapshot = await getDocs(q);
      
      const updatePromises: Promise<void>[] = [];
      let checkedOutCount = 0;
      querySnapshot.forEach((document) => {
        const data = document.data();
        if (!data.timestampOut) {
          checkedOutCount++;
          updatePromises.push(
            updateDoc(doc(db, "attendance", document.id), {
              timestampOut: now.getTime(),
              autoCheckedOut: true
            })
          );
        }
      });
      
      await Promise.all(updatePromises);
      res.json({ success: true, count: checkedOutCount, dateStr });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: String(error) });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
