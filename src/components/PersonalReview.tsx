import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { HfInference } from "@huggingface/inference";
import { toast } from "sonner";

const hf = new HfInference(import.meta.env.VITE_HF_API_KEY);


const PersonalReview = () => {
  const [reviewText, setReviewText] = useState("");
  const [emotion, setEmotion] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const analyzeReview = async () => {
    if (!reviewText.trim()) {
      toast({
        title: "Write something first!",
        description: "Please enter a review before analyzing.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setEmotion(null);
    setRecommendations([]);

    try {
   
      const result = await hf.textClassification({
        model: "distilbert-base-uncased-finetuned-sst-2-english",
        inputs: reviewText,
      });

      const label = result[0].label.toLowerCase();

      let detectedEmotion = "neutral";
      if (label.includes("positive")) detectedEmotion = "positive";
      else if (label.includes("negative")) detectedEmotion = "negative";

      setEmotion(detectedEmotion);

     
      let recs: string[] = [];
      if (detectedEmotion === "negative") {
        recs = [
          "Sorry this didn’t meet your expectations — explore our top-rated dishes 🍝",
          "Check what others loved the most to discover better options 😋",
          "You might enjoy our chef’s recommendations today 👨‍🍳",
        ];
      } else if (detectedEmotion === "positive") {
        recs = [
          "Awesome! You might also love these customer favorites 🍰",
          "Try pairing your dish with our signature drinks 🍹",
          "Explore similar cuisines people are loving this week 😍",
        ];
      } else {
        recs = [
          "Thanks! Explore trending meals 🌮",
          "Check what’s currently popular among users 🍕",
        ];
      }

      await new Promise((res) => setTimeout(res, 500));
      setRecommendations(recs);

      toast({
        title: "Analysis complete",
        description: `Detected emotion: ${detectedEmotion}`,
      });
    } catch (err: any) {
      console.error("Error:", err);
      toast({
        title: "Error analyzing review",
        description:
          err.message || "Something went wrong during sentiment analysis.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };





  return (
    <Card className="border-2 mt-8">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          Write Your Review <Sparkles className="w-4 h-4 text-primary" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          className="w-full p-3 border rounded-lg min-h-[100px] focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Type your personal review here..."
        />
        <Button
          onClick={analyzeReview}
          disabled={loading}
          className="mt-4 bg-primary text-white"
        >
          {loading ? "Analyzing..." : "Analyze Review"}
        </Button>

        {emotion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6"
          >
            <p className="text-lg font-semibold">
              Detected Emotion:{" "}
              <span
                className={
                  emotion === "positive"
                    ? "text-green-500"
                    : emotion === "negative"
                    ? "text-red-500"
                    : "text-yellow-500"
                }
              >
                {emotion}
              </span>
            </p>

            <div className="mt-4 space-y-2">
              <h4 className="font-semibold">Recommendations:</h4>
              <ul className="list-disc ml-6 text-muted-foreground">
                {recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
};

export default PersonalReview;
