// Figma: Login e Cadastro › divisor "ou"
import { Separator } from '@/components/ui/separator';

export function OrDivider() {
  return (
    <div className="flex items-center gap-3">
      <Separator className="flex-1" />
      <span className="text-xs text-gray-500">ou</span>
      <Separator className="flex-1" />
    </div>
  );
}
