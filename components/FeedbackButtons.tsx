"use client";

import { useState } from "react";
import { ThumbsUp, ThumbsDown, Check } from "lucide-react";

interface FeedbackButtonsProps {
  classificationId: number;
}

export default function FeedbackButtons({ classificationId }: FeedbackButtonsProps) {
  const [voted, setVoted] = useState<"up" | "down" | null>(null);

  const handleVote = (direction: "up" | "down") => {
    setVoted(direction);
    // In a real app: POST /api/v1/classifications/:id/feedback
    console.log(`Feedback for ${classificationId}: ${direction}`);
  };

  if (voted) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-green-600 font-medium">
        <Check size={12} />
        Thanks for the feedback
      </span>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <span className="text-xs text-slate-400 mr-1">Correct?</span>
      <button
        onClick={() => handleVote("up")}
        className="p-1 rounded text-slate-400 hover:text-green-600 hover:bg-green-50 transition-colors"
        aria-label="Mark classification correct"
      >
        <ThumbsUp size={13} />
      </button>
      <button
        onClick={() => handleVote("down")}
        className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
        aria-label="Mark classification incorrect"
      >
        <ThumbsDown size={13} />
      </button>
    </div>
  );
}
