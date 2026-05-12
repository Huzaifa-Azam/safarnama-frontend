// src/components/chat/SatisfactionCheck.tsx
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, ThumbsUp, ThumbsDown, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface SatisfactionCheckProps {
  onApprove: () => void;
  onRequestChanges: () => void;
  onDownload: () => void;
  isApproved: boolean;
}

export default function SatisfactionCheck({
  onApprove,
  onRequestChanges,
  onDownload,
  isApproved,
}: SatisfactionCheckProps) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    await onDownload();
    setTimeout(() => setDownloading(false), 1000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="my-4"
    >
      <Card className="p-4 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
        {!isApproved ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>Are you satisfied with this travel plan?</span>
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={onApprove}
                className="flex-1 gap-2"
                variant="default"
              >
                <ThumbsUp className="w-4 h-4" />
                Yes, looks great!
              </Button>
              
              <Button
                onClick={onRequestChanges}
                className="flex-1 gap-2"
                variant="outline"
              >
                <ThumbsDown className="w-4 h-4" />
                Need changes
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-green-700">
              <ThumbsUp className="w-4 h-4" />
              <span>Perfect! Your travel plan is ready to download.</span>
            </div>
            
            <Button
              onClick={handleDownload}
              className="w-full gap-2"
              disabled={downloading}
            >
              <Download className="w-4 h-4" />
              {downloading ? 'Generating PDF...' : 'Download Travel Plan (PDF)'}
            </Button>
          </div>
        )}
      </Card>
    </motion.div>
  );
}