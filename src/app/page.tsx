import { Badge } from "@/components/ui/badge";
import { SSMApp } from "@/components/ssm/ssm-app";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-sm text-muted-foreground">SSM × n8n — dos fases</p>
            <h1 className="text-xl font-semibold tracking-tight">
              Análisis problemático — Región La Libertad
            </h1>
          </div>
          <Badge variant="secondary">Mundo 2</Badge>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <SSMApp />
      </main>
    </div>
  );
}
