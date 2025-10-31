import { Check, Palette } from 'lucide-react'
import { useTheme } from '@/context/theme-provider'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export function ThemeSwitch() {
  const { colorScheme, setColorScheme } = useTheme()

  const colorSchemes = [
    { value: 'neutral', label: 'Neutral', color: 'bg-gray-500' },
    { value: 'pastel', label: 'Pastel', color: 'bg-yellow-300' },
    { value: 'ocean', label: 'Ocean', color: 'bg-blue-500' },
    { value: 'militar', label: 'Militar', color: 'bg-green-600' },
    { value: 'contraste', label: 'Contraste', color: 'bg-cyan-500' },
    { value: 'neon', label: 'Neon', color: 'bg-green-400' },
    { value: 'arena', label: 'Arena', color: 'bg-yellow-500' },
    { value: 'cielo', label: 'Cielo', color: 'bg-sky-400' },
  ] as const

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' size='icon' className='scale-95 rounded-full'>
          <Palette className='size-[1.2rem]' />
          <span className='sr-only'>Selector de esquema de color</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className="w-48">
        <DropdownMenuLabel>Esquema de Color</DropdownMenuLabel>
        
        {colorSchemes.map((scheme) => (
          <DropdownMenuItem
            key={scheme.value}
            onClick={() => setColorScheme(scheme.value)}
            className="flex items-center gap-2"
          >
            <div className={`size-3 rounded-full ${scheme.color}`} />
            <span>{scheme.label}</span>
            {colorScheme === scheme.value && (
              <Check size={14} className="ml-auto" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
