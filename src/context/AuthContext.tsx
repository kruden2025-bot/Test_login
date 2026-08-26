import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { db } from '../firebase';
import { collection, doc, onSnapshot, setDoc, deleteDoc, getDocs, writeBatch } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  users: User[];
  loading: boolean;
  login: (uid: string) => void;
  logout: () => void;
  register: (data: Omit<User, 'uid' | 'isActive'>) => void;
  addUser: (data: Omit<User, 'uid' | 'isActive'>) => void;
  updateUser: (uid: string, data: Partial<User>) => void;
  deleteUser: (uid: string) => void;
  clearAllUsers: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const initialMockUsers: User[] = [
  { uid: 'u0', employeeId: 'admin', firstName: 'ผู้ดูแล', lastName: 'ระบบ', position: 'ผู้ดูแลระบบ', role: 'admin', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png" },
  { uid: 'u1', employeeId: 'D001', firstName: 'นายมงคล', lastName: 'นิพรรัมย์', position: 'ผู้อำนวยการโรงเรียน', role: 'director', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/4140/4140037.png" },
  { uid: 'u2', employeeId: 'D002', firstName: 'นายศิริชัย', lastName: 'จันทะขาล', position: 'รองผู้อำนวยการโรงเรียน', role: 'director', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/4140/4140048.png" },
  { uid: 'u3', employeeId: 'S001', firstName: 'นางกนกวรรณ', lastName: 'ยืนยง', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345383.png" },
  { uid: 'u4', employeeId: 'S002', firstName: 'นางสุรีย์พร', lastName: 'หาปัญนะ', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345328.png" },
  { uid: 'u5', employeeId: 'S003', firstName: 'นางศิวพร', lastName: 'ทองโพธิ์', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345383.png" },
  { uid: 'u6', employeeId: 'S004', firstName: 'นางสาวภัทร์พิมล', lastName: 'น้ำคำ', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345328.png" },
  { uid: 'u7', employeeId: 'S005', firstName: 'นางอรพิน', lastName: 'รักษากิจ', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345383.png" },
  { uid: 'u8', employeeId: 'S006', firstName: 'นายอนันต์', lastName: 'ทองสุทธิ์', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/4140/4140048.png" },
  { uid: 'u9', employeeId: 'S007', firstName: 'นางสาวจริยา', lastName: 'จริตรัมย์', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345328.png" },
  { uid: 'u10', employeeId: 'S008', firstName: 'นางสาวภัสตราภรณ์', lastName: 'กระแจะจันทร์', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345383.png" },
  { uid: 'u11', employeeId: 'S009', firstName: 'นางสาวนารินทร์', lastName: 'ถิ่นขาว', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345328.png" },
  { uid: 'u12', employeeId: 'S010', firstName: 'นายชนม์ชนก', lastName: 'พะนิรัมย์', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/4140/4140037.png" },
  { uid: 'u13', employeeId: 'S011', firstName: 'นายอธิปัตย์', lastName: 'เอนกบุญ', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/4140/4140048.png" },
  { uid: 'u14', employeeId: 'S012', firstName: 'นางสาวปรียารัตน์', lastName: 'จันทรเพ็ชร', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345328.png" },
  { uid: 'u15', employeeId: 'S013', firstName: 'นางสาวอรนลิน', lastName: 'บุญรอด', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345383.png" },
  { uid: 'u16', employeeId: 'S014', firstName: 'นางสาววรรณพร', lastName: 'สายบุตร', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345328.png" },
  { uid: 'u17', employeeId: 'S015', firstName: 'นางอุมาพร', lastName: 'บุญรอด', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345383.png" },
  { uid: 'u18', employeeId: 'S016', firstName: 'นางสาวดวงภร', lastName: 'โจมรัมย์', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345328.png" },
  { uid: 'u19', employeeId: 'S017', firstName: 'นางสาวปรีดาภรณ์', lastName: 'พิเลิศรัมย์', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345383.png" },
  { uid: 'u20', employeeId: 'S018', firstName: 'นางสาวสุทัดดาว', lastName: 'ทองนำ', position: 'ครู', role: 'staff', isActive: true, avatar: "https://cdn-icons-png.flaticon.com/512/8345/8345328.png" }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('auth_user_v2');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      if (snapshot.empty) {
        // Seed initial data if empty
        const batch = writeBatch(db);
        initialMockUsers.forEach(u => {
          const docRef = doc(db, 'users', u.uid);
          batch.set(docRef, u);
        });
        batch.commit();
      } else {
        const fetchedUsers = snapshot.docs.map(doc => {
          const data = doc.data() as User;
          const userObj = { uid: doc.id, ...data };
          return userObj;
        });
        
        // Ensure admin user exists
        const adminExists = fetchedUsers.some(u => u.uid === 'u0');
        if (!adminExists) {
          const adminUser = initialMockUsers.find(u => u.uid === 'u0');
          if (adminUser) {
            setDoc(doc(db, 'users', 'u0'), adminUser);
            fetchedUsers.push(adminUser);
          }
        }
        
        setUsers(fetchedUsers);
        
        // Update current user if it changed in firestore
        if (user) {
          const updatedCurrentUser = fetchedUsers.find(u => u.uid === user.uid);
          if (updatedCurrentUser) {
            setUser(updatedCurrentUser);
            localStorage.setItem('auth_user_v2', JSON.stringify(updatedCurrentUser));
          }
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.uid]);

  const login = (uid: string) => {
    const foundUser = users.find(u => u.uid === uid);
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('auth_user_v2', JSON.stringify(foundUser));
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('auth_user_v2');
  };

  const register = async (data: Omit<User, 'uid' | 'isActive'>) => {
    const uid = 'user_' + Date.now().toString();
    const newUser: User = { ...data, uid, isActive: true };
    await setDoc(doc(db, 'users', uid), newUser);
    setUser(newUser);
    localStorage.setItem('auth_user_v2', JSON.stringify(newUser));
  };

  const addUser = async (data: Omit<User, 'uid' | 'isActive'>) => {
    const uid = 'user_' + Date.now().toString();
    const newUser: User = { ...data, uid, isActive: true };
    await setDoc(doc(db, 'users', uid), newUser);
  };

  const updateUser = async (uid: string, data: Partial<User>) => {
    const userRef = doc(db, 'users', uid);
    await setDoc(userRef, data, { merge: true });
    if (user?.uid === uid) {
      const updatedUser = { ...user, ...data };
      setUser(updatedUser);
      localStorage.setItem('auth_user_v2', JSON.stringify(updatedUser));
    }
  };

  const deleteUser = async (uid: string) => {
    await deleteDoc(doc(db, 'users', uid));
    if (user?.uid === uid) {
      logout();
    }
  };

  const clearAllUsers = async () => {
    const keepAdmin = users.find(u => u.role === 'admin' || u.uid === 'u0');
    const usersSnapshot = await getDocs(collection(db, 'users'));
    const batch = writeBatch(db);
    
    usersSnapshot.forEach((document) => {
      if (document.id !== keepAdmin?.uid) {
        batch.delete(document.ref);
      }
    });
    
    await batch.commit();
  };

  return (
    <AuthContext.Provider value={{ user, users, loading, login, logout, register, addUser, updateUser, deleteUser, clearAllUsers }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
