import { useState } from 'react';
import LoginScreen from './components/LoginScreen';
import RegisterScreen from './components/RegisterScreen';
import WelcomeScreen from './components/WelcomeScreen';
import ImportContactsScreen from './components/ImportContactsScreen';
import ClientListScreen from './components/ClientListScreen';
import DashboardScreen from './components/DashboardScreen';
import { Toaster } from './components/ui/sonner';

export type UserRole = 'client' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  company: string;
  segment: string;
  role: UserRole;
}

export interface Contact {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string;
  status: 'pending' | 'analyzed';
  npsScore?: number;
  region?: string;
}

export interface NPSAnalysis {
  contactId: string;
  score: number;
  region: string;
  feedback?: string;
}

export type Screen = 'login' | 'register' | 'welcome' | 'import' | 'clientList' | 'dashboard';

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [npsAnalyses, setNpsAnalyses] = useState<NPSAnalysis[]>([]);

  const handleLogin = (email: string, password: string) => {
    // Mock authentication
    // Admin: admin@firenps.com / Password: admin123
    // Client: any other email
    if (email === 'admin@firenps.com' && password === 'admin123') {
      const adminUser: User = {
        id: '1',
        name: 'Administrador',
        email: email,
        company: 'FireNPS',
        segment: 'Tecnologia',
        role: 'admin'
      };
      setCurrentUser(adminUser);
      setCurrentScreen('clientList');
    } else {
      // Mock client login
      const clientUser: User = {
        id: '2',
        name: 'Cliente Demo',
        email: email,
        company: 'Empresa Demo',
        segment: 'Varejo',
        role: 'client'
      };
      setCurrentUser(clientUser);
      setCurrentScreen('dashboard');
    }
  };

  const handleRegister = (userData: Omit<User, 'id' | 'role'>) => {
    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
      role: 'client'
    };
    setCurrentUser(newUser);
    setCurrentScreen('welcome');
  };

  const handleWelcomeComplete = () => {
    if (currentUser?.role === 'admin') {
      setCurrentScreen('clientList');
    } else {
      setCurrentScreen('dashboard');
    }
  };

  const handleImportContacts = (newContacts: Omit<Contact, 'id' | 'code' | 'status'>[]) => {
    const contactsWithIds = newContacts.map((contact, index) => ({
      ...contact,
      id: Date.now().toString() + index,
      code: `CLI${String(contacts.length + index + 1).padStart(4, '0')}`,
      status: 'pending' as const
    }));
    setContacts([...contacts, ...contactsWithIds]);
  };

  const handleAnalyze = (contactId: string, analysis: NPSAnalysis) => {
    setNpsAnalyses([...npsAnalyses, analysis]);
    setContacts(contacts.map(c => 
      c.id === contactId 
        ? { ...c, status: 'analyzed', npsScore: analysis.score, region: analysis.region }
        : c
    ));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentScreen('login');
  };

  const navigateToImport = () => {
    setCurrentScreen('import');
  };

  const navigateToDashboard = () => {
    setCurrentScreen('dashboard');
  };

  const navigateToClientList = () => {
    setCurrentScreen('clientList');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {currentScreen === 'login' && (
        <LoginScreen 
          onLogin={handleLogin}
          onNavigateToRegister={() => setCurrentScreen('register')}
        />
      )}
      
      {currentScreen === 'register' && (
        <RegisterScreen 
          onRegister={handleRegister}
          onNavigateToLogin={() => setCurrentScreen('login')}
        />
      )}
      
      {currentScreen === 'welcome' && (
        <WelcomeScreen onContinue={handleWelcomeComplete} />
      )}
      
      {currentScreen === 'import' && currentUser && (
        <ImportContactsScreen 
          user={currentUser}
          onImport={handleImportContacts}
          onLogout={handleLogout}
          onNavigateToDashboard={navigateToDashboard}
        />
      )}
      
      {currentScreen === 'clientList' && currentUser && (
        <ClientListScreen 
          user={currentUser}
          contacts={contacts}
          onAnalyze={handleAnalyze}
          onLogout={handleLogout}
        />
      )}
      
      {currentScreen === 'dashboard' && currentUser && (
        <DashboardScreen 
          user={currentUser}
          contacts={contacts}
          npsAnalyses={npsAnalyses}
          onLogout={handleLogout}
          onNavigateToImport={navigateToImport}
        />
      )}
      
      <Toaster />
    </div>
  );
}

export default App;
