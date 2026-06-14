import { useCurrency, AVAILABLE_CURRENCIES } from "@/contexts/CurrencyContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CurrencySelector() {
  const { currency, setCurrency } = useCurrency();

  return (
    <Select value={currency.code} onValueChange={setCurrency}>
      <SelectTrigger className="w-[80px] h-8 text-xs border-border/50 bg-transparent text-foreground">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="bg-card border-border max-h-60">
        {AVAILABLE_CURRENCIES.map((c) => (
          <SelectItem key={c.code} value={c.code} className="text-xs">
            {c.symbol} {c.code}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
