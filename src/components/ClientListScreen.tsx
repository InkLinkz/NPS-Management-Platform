import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { toast } from 'sonner@2.0.3';
import { ClipboardList, LogOut } from 'lucide-react';
import type { User, Contact, NPSAnalysis } from '../App';

interface ClientListScreenProps {
  user: User;
  contacts: Contact[];
  onAnalyze: (contactId: string, analysis: NPSAnalysis) => void;
  onLogout: () => void;
}

const brazilianStates = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG',
  'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

export default function ClientListScreen({ user, contacts, onAnalyze, onLogout }: ClientListScreenProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [npsScore, setNpsScore] = useState('');
  const [region, setRegion] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleOpenDialog = (contact: Contact) => {
    setSelectedContact(contact);
    setIsDialogOpen(true);
    setNpsScore('');
    setRegion('');
    setFeedback('');
  };

  const handleSubmitAnalysis = () => {
    if (!selectedContact) return;

    const score = parseInt(npsScore);
    
    if (!npsScore || score < 0 || score > 10) {
      toast.error('Por favor, insira uma nota entre 0 e 10');
      return;
    }

    if (!region) {
      toast.error('Por favor, selecione uma região');
      return;
    }

    const analysis: NPSAnalysis = {
      contactId: selectedContact.id,
      score,
      region,
      feedback
    };

    onAnalyze(selectedContact.id, analysis);
    toast.success('Análise registrada com sucesso!');
    setIsDialogOpen(false);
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
              <span className="text-gray-600">Painel Administrador</span>
            </div>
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

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ClipboardList className="w-6 h-6 text-orange-500" />
              <CardTitle>Lista de Clientes para Análise</CardTitle>
            </div>
            <CardDescription>
              Gerencie e realize análises de NPS dos clientes cadastrados
            </CardDescription>
          </CardHeader>
          <CardContent>
            {contacts.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <ClipboardList className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Nenhum cliente cadastrado ainda</p>
                <p className="text-sm">Aguarde os clientes importarem seus contatos</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Código</TableHead>
                      <TableHead>Nome</TableHead>
                      <TableHead>E-mail</TableHead>
                      <TableHead>Telefone</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {contacts.map((contact) => (
                      <TableRow key={contact.id}>
                        <TableCell>{contact.code}</TableCell>
                        <TableCell>{contact.name}</TableCell>
                        <TableCell>{contact.email}</TableCell>
                        <TableCell>{contact.phone}</TableCell>
                        <TableCell>
                          {contact.status === 'pending' ? (
                            <Badge variant="secondary">Pendente</Badge>
                          ) : (
                            <Badge className="bg-green-500">Analisado</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            onClick={() => handleOpenDialog(contact)}
                            disabled={contact.status === 'analyzed'}
                            className="bg-orange-500 hover:bg-orange-600"
                          >
                            {contact.status === 'analyzed' ? 'Concluído' : 'Realizar análise'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Analysis Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar Análise NPS</DialogTitle>
            <DialogDescription>
              Preencha os dados coletados da pesquisa com {selectedContact?.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="npsScore">Nota NPS (0 a 10)</Label>
              <Input
                id="npsScore"
                type="number"
                min="0"
                max="10"
                placeholder="Digite a nota de 0 a 10"
                value={npsScore}
                onChange={(e) => setNpsScore(e.target.value)}
              />
              <p className="text-xs text-gray-500">
                0-6: Detrator | 7-8: Neutro | 9-10: Promotor
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="region">Região/Estado</Label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o estado" />
                </SelectTrigger>
                <SelectContent>
                  {brazilianStates.map((state) => (
                    <SelectItem key={state} value={state}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="feedback">Feedback (opcional)</Label>
              <Input
                id="feedback"
                placeholder="Comentários do cliente"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSubmitAnalysis}
                className="flex-1 bg-orange-500 hover:bg-orange-600"
              >
                Salvar análise
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
