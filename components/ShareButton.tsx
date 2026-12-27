import axios from "axios";
import { Copy, Share2, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { apiErrorMessage } from "@/hooks/useContent";

export const ShareButton = ({ spaceId }: { spaceId?: string | null }) => {
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const generateLink = async () => {
    setLoading(true);
    try {
      const { data } = await axios.post<{ token: string }>(
        "/api/share",
        spaceId ? { spaceId } : {}
      );
      setShareUrl(`${window.location.origin}/share/${data.token}`);
    } catch (error) {
      toast.error(apiErrorMessage(error, "Failed to generate link"));
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Link copied");
  };

  return (
    <Dialog onOpenChange={(open) => !open && setShareUrl(null)}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
          aria-label="Share"
        >
          <Share2 className="size-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {spaceId ? "Share this space" : "Share your Second Brain"}
          </DialogTitle>
          <DialogDescription>
            Anyone with the link can view{" "}
            {spaceId ? "the items in this space" : "everything you have saved"}.
          </DialogDescription>
        </DialogHeader>
        <Button onClick={generateLink} disabled={loading}>
          {loading ? "Generating..." : "Generate shareable link"}
        </Button>
        {shareUrl && (
          <div className="relative">
            <Input className="pr-10" value={shareUrl} readOnly />
            <button
              onClick={copyToClipboard}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 transition-colors hover:bg-muted"
              aria-label="Copy link"
            >
              {copied ? (
                <Check size={16} className="text-green-600" />
              ) : (
                <Copy size={16} className="text-muted-foreground" />
              )}
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
