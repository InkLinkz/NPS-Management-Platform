import { useMemo } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { LogOut, Upload, TrendingUp, Users, Smile, Frown, Meh } from 'lucide-react';
import type { User, Contact, NPSAnalysis } from '../App';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

interface DashboardScreenProps {
  user: User;
  contacts: Contact[];
  npsAnalyses: NPSAnalysis[];
  onLogout: () => void;
  onNavigateToImport: () => void;
}

const COLORS = {
  detractor: '#ef4444',
  neutral: '#f59e0b',
  promoter: '#22c55e'
};

export default function DashboardScreen({ 
  user, 
  contacts, 
  npsAnalyses, 
  onLogout, 
  onNavigateToImport 
}: DashboardScreenProps) {
  
  const analyzedContacts = contacts.filter(c => c.status === 'analyzed');
  
  const npsMetrics = useMemo(() => {
    if (analyzedContacts.length === 0) {
      return {
        npsScore: 0,
        detractors: 0,
        neutrals: 0,
        promoters: 0,
        detractorsPercent: 0,
        neutralsPercent: 0,
        promotersPercent: 0
      };
    }

    const detractors = analyzedContacts.filter(c => c.npsScore! <= 6).length;
    const neutrals = analyzedContacts.filter(c => c.npsScore! >= 7 && c.npsScore! <= 8).length;
    const promoters = analyzedContacts.filter(c => c.npsScore! >= 9).length;
    const total = analyzedContacts.length;

    const detractorsPercent = (detractors / total) * 100;
    const neutralsPercent = (neutrals / total) * 100;
    const promotersPercent = (promoters / total) * 100;

    const npsScore = promotersPercent - detractorsPercent;

    return {
      npsScore: Math.round(npsScore),
      detractors,
      neutrals,
      promoters,
      detractorsPercent: Math.round(detractorsPercent),
      neutralsPercent: Math.round(neutralsPercent),
      promotersPercent: Math.round(promotersPercent)
    };
  }, [analyzedContacts]);

  const pieData = [
    { name: 'Detratores', value: npsMetrics.detractors, color: COLORS.detractor },
    { name: 'Neutros', value: npsMetrics.neutrals, color: COLORS.neutral },
    { name: 'Promotores', value: npsMetrics.promoters, color: COLORS.promoter }
  ].filter(item => item.value > 0);

  const regionData = useMemo(() => {
    const regions: { [key: string]: { total: number; avgScore: number; scores: number[] } } = {};
    
    analyzedContacts.forEach(contact => {
      if (contact.region) {
        if (!regions[contact.region]) {
          regions[contact.region] = { total: 0, avgScore: 0, scores: [] };
        }
        regions[contact.region].total++;
        regions[contact.region].scores.push(contact.npsScore!);
      }
    });

    return Object.entries(regions).map(([region, data]) => ({
      region,
      total: data.total,
      avgScore: Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length)
    })).sort((a, b) => b.avgScore - a.avgScore);
  }, [analyzedContacts]);

  const getNPSLevel = (score: number) => {
    if (score >= 75) return { label: 'Excelente', color: 'text-green-600' };
    if (score >= 50) return { label: 'Muito Bom', color: 'text-green-500' };
    if (score >= 0) return { label: 'Razoável', color: 'text-yellow-500' };
    if (score >= -50) return { label: 'Ruim', color: 'text-orange-500' };
    return { label: 'Crítico', color: 'text-red-500' };
  };

  const npsLevel = getNPSLevel(npsMetrics.npsScore);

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
                onClick={onNavigateToImport}
              >
                <Upload className="w-4 h-4 mr-2" />
                Importar Contatos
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
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total de Contatos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-gray-500" />
                <span className="text-3xl">{contacts.length}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Analisados</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                <span className="text-3xl">{analyzedContacts.length}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Pendentes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Meh className="w-5 h-5 text-orange-500" />
                <span className="text-3xl">{contacts.length - analyzedContacts.length}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>NPS Score</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <span className={`text-3xl ${npsLevel.color}`}>{npsMetrics.npsScore}</span>
                <Badge variant="outline" className={npsLevel.color}>
                  {npsLevel.label}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {analyzedContacts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              <Upload className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Nenhuma análise disponível ainda</p>
              <p className="text-sm">Importe contatos e aguarde nossa equipe realizar as análises</p>
              <Button
                onClick={onNavigateToImport}
                className="mt-4 bg-orange-500 hover:bg-orange-600"
              >
                <Upload className="w-4 h-4 mr-2" />
                Importar Contatos
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* NPS Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* NPS Gauge */}
              <Card>
                <CardHeader>
                  <CardTitle>Resultado Geral do NPS</CardTitle>
                  <CardDescription>Baseado em {analyzedContacts.length} análise(s)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center space-y-4">
                    <div className="relative inline-block">
                      <svg width="200" height="120" viewBox="0 0 200 120">
                        {/* Background arc */}
                        <path
                          d="M 20 100 A 80 80 0 0 1 180 100"
                          fill="none"
                          stroke="#e5e7eb"
                          strokeWidth="20"
                        />
                        {/* Colored arc based on NPS score */}
                        <path
                          d="M 20 100 A 80 80 0 0 1 180 100"
                          fill="none"
                          stroke={
                            npsMetrics.npsScore >= 50 ? '#22c55e' :
                            npsMetrics.npsScore >= 0 ? '#f59e0b' :
                            '#ef4444'
                          }
                          strokeWidth="20"
                          strokeDasharray={`${((npsMetrics.npsScore + 100) / 200) * 251} 251`}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center pt-8">
                        <div className="text-center">
                          <div className={`text-4xl ${npsLevel.color}`}>{npsMetrics.npsScore}</div>
                          <div className="text-sm text-gray-500">{npsLevel.label}</div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 pt-4">
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                          <Frown className="w-4 h-4 text-red-500" />
                          <span className="text-xs text-gray-500">Detratores</span>
                        </div>
                        <div className="text-2xl text-red-500">{npsMetrics.detractorsPercent}%</div>
                      </div>
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                          <Meh className="w-4 h-4 text-orange-500" />
                          <span className="text-xs text-gray-500">Neutros</span>
                        </div>
                        <div className="text-2xl text-orange-500">{npsMetrics.neutralsPercent}%</div>
                      </div>
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                          <Smile className="w-4 h-4 text-green-500" />
                          <span className="text-xs text-gray-500">Promotores</span>
                        </div>
                        <div className="text-2xl text-green-500">{npsMetrics.promotersPercent}%</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Distribution Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Distribuição de Respostas</CardTitle>
                  <CardDescription>Proporção entre categorias</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Regional Analysis */}
            {regionData.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Análise por Região</CardTitle>
                  <CardDescription>Desempenho do NPS por estado</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={regionData.slice(0, 10)}>
                          <XAxis dataKey="region" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="avgScore" fill="#fb923c" name="NPS Médio" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="overflow-auto max-h-[300px]">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Estado</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead>NPS Médio</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {regionData.map((region) => (
                            <TableRow key={region.region}>
                              <TableCell>{region.region}</TableCell>
                              <TableCell>{region.total}</TableCell>
                              <TableCell>
                                <Badge 
                                  variant="outline"
                                  className={
                                    region.avgScore >= 7 ? 'text-green-600 border-green-600' :
                                    region.avgScore >= 5 ? 'text-yellow-600 border-yellow-600' :
                                    'text-red-600 border-red-600'
                                  }
                                >
                                  {region.avgScore}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Contact List */}
            <Card>
              <CardHeader>
                <CardTitle>Detalhamento dos Contatos</CardTitle>
                <CardDescription>Lista completa de análises realizadas</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Código</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>E-mail</TableHead>
                        <TableHead>Telefone</TableHead>
                        <TableHead>Região</TableHead>
                        <TableHead>Nota NPS</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {contacts.map((contact) => (
                        <TableRow key={contact.id}>
                          <TableCell>{contact.code}</TableCell>
                          <TableCell>{contact.name}</TableCell>
                          <TableCell>{contact.email}</TableCell>
                          <TableCell>{contact.phone}</TableCell>
                          <TableCell>{contact.region || '-'}</TableCell>
                          <TableCell>
                            {contact.npsScore !== undefined ? (
                              <Badge 
                                variant="outline"
                                className={
                                  contact.npsScore >= 9 ? 'text-green-600 border-green-600' :
                                  contact.npsScore >= 7 ? 'text-yellow-600 border-yellow-600' :
                                  'text-red-600 border-red-600'
                                }
                              >
                                {contact.npsScore}
                              </Badge>
                            ) : '-'}
                          </TableCell>
                          <TableCell>
                            {contact.status === 'pending' ? (
                              <Badge variant="secondary">Pendente</Badge>
                            ) : (
                              <Badge className="bg-green-500">Analisado</Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
