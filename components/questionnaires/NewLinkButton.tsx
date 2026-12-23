import { Send } from "lucide-react";

import { Link } from "@/i18n/navigation";

export const NewLinkButton = () => {
  return (
    <Link href="/questionnaires" className="btn-line">
      <Send size={17} aria-hidden="true" /> שליחת שאלון
    </Link>
  );
};
