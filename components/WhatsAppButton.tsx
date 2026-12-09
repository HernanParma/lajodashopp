import { whatsappLink } from '@/lib/config';

export function WhatsAppButton() {
  const href = whatsappLink('Hola, quiero consultar por un disfraz de La jodas shopp.');
  if (!href) return null;

  return (
    <a
      href={href}
      className="whatsapp-fab"
      target="_blank"
      rel="noreferrer"
      aria-label="Escribir por WhatsApp al 11 2780-7890"
    >
      <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden>
        <path
          fill="currentColor"
          d="M20.5 3.5A11 11 0 0 0 2.1 16.8L1 23l6.3-1.1A11 11 0 0 0 12 22a11 11 0 0 0 8.5-18.5zM12 20.2a9.1 9.1 0 0 1-4.6-1.3l-.3-.2-3.8.7.7-3.6-.2-.4A9.1 9.1 0 1 1 12 20.2zm5-6.8c-.3-.1-1.6-.8-1.8-.9s-.4-.1-.6.1-.7.9-.9 1.1-.3.2-.6.1a7.5 7.5 0 0 1-2.2-1.4 8.3 8.3 0 0 1-1.5-1.9c-.2-.3 0-.4.1-.6l.4-.4.3-.3a.4.4 0 0 0 0-.5c-.1-.1-.6-1.5-.8-2s-.4-.5-.6-.5h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-1 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4.1c.6.2 1.1.4 1.5.5a3.6 3.6 0 0 0 1.7.1 2.8 2.8 0 0 0 1.8-1.2 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.6-.3z"
        />
      </svg>
    </a>
  );
}
