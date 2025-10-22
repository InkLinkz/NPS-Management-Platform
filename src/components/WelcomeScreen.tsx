import { Button } from './ui/button';
import { Card, CardContent, CardHeader } from './ui/card';
import { CheckCircle } from 'lucide-react';

interface WelcomeScreenProps {
  onContinue: () => void;
}

export default function WelcomeScreen({ onContinue }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-500 via-orange-400 to-orange-500 p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <div className="bg-orange-500 text-white px-6 py-3 rounded-lg">
              <h1 className="text-2xl">FireNPS</h1>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-center">
            <CheckCircle className="w-24 h-24 text-green-500" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl text-gray-900">Cadastro realizado com sucesso!</h2>
            <p className="text-gray-600">
              Ficamos felizes em você acreditar na nossa plataforma
            </p>
          </div>

          <Button 
            onClick={onContinue}
            className="w-full bg-orange-500 hover:bg-orange-600"
          >
            Comece a usar
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
