import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner@2.0.3';
import { Upload, Plus, Trash2, LogOut, LayoutDashboard } from 'lucide-react';
import type { User, Contact } from '../App';

interface ImportContactsScreenProps {
  user: User;
  onImport: (contacts: Omit<Contact, 'id' | 'code' | 'status'>[]) => void;
  onLogout: () => void;
  onNavigateToDashboard: () => void;
}

export default function ImportContactsScreen({ 
  user, 
  onImport, 
  onLogout,
  onNavigateToDashboard 
}: ImportContactsScreenProps) {
  const [contacts, setContacts] = useState([
    { name: '', email: '', phone: '' }
  ]);

  const addContact = () => {
    setContacts([...contacts, { name: '', email: '', phone: '' }]);
  };

  const removeContact = (index: number) => {
    if (contacts.length === 1) {
      toast.error('Você precisa ter pelo menos um contato');
      return;
    }
    setContacts(contacts.filter((_, i) => i !== index));
  };

  const updateContact = (index: number, field: string, value: string) => {
    const newContacts = [...contacts];
    newContacts[index] = { ...newContacts[index], [field]: value };
    setContacts(newContacts);
  };

  const handleImport = () => {
    // Validação
    const validContacts = contacts.filter(c => c.name && c.email && c.phone);
    
    if (validContacts.length === 0) {
      toast.error('Por favor, preencha pelo menos um contato completo');
      return;
    }

    onImport(validContacts);
    toast.success(`${validContacts.length} contato(s) importado(s) com sucesso!`);
    
    // Resetar formulário
    setContacts([{ name: '', email: '', phone: '' }]);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="bg-orange-500 text-white px-4 py-2 rounded">
                <span>FireNPS</span>
              </div>
              <span className="text-gray-600">Olá, {user.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onNavigateToDashboard}
              >
                <LayoutDashboard className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto p-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Upload className="w-6 h-6 text-orange-500" />
              <CardTitle>Importação de Contatos</CardTitle>
            </div>
            <CardDescription>
              Adicione os dados dos clientes que receberão as pesquisas de NPS
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {contacts.map((contact, index) => (
              <div key={index} className="p-4 border rounded-lg bg-gray-50">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-600">Contato {index + 1}</span>
                  {contacts.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeContact(index)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor={`name-${index}`}>Nome</Label>
                    <Input
                      id={`name-${index}`}
                      placeholder="Nome do cliente"
                      value={contact.name}
                      onChange={(e) => updateContact(index, 'name', e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor={`email-${index}`}>E-mail</Label>
                    <Input
                      id={`email-${index}`}
                      type="email"
                      placeholder="email@exemplo.com"
                      value={contact.email}
                      onChange={(e) => updateContact(index, 'email', e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor={`phone-${index}`}>Telefone</Label>
                    <Input
                      id={`phone-${index}`}
                      type="tel"
                      placeholder="(11) 99999-9999"
                      value={contact.phone}
                      onChange={(e) => updateContact(index, 'phone', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={addContact}
                className="flex-1"
              >
                <Plus className="w-4 h-4 mr-2" />
                Adicionar outro contato
              </Button>
              
              <Button
                onClick={handleImport}
                className="flex-1 bg-orange-500 hover:bg-orange-600"
              >
                <Upload className="w-4 h-4 mr-2" />
                Importar contatos
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
