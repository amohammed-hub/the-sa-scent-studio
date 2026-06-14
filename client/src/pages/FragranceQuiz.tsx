import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useCart } from "@/contexts/CartContext";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Heart, ArrowRight, ArrowLeft, Sparkles, RotateCcw } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface QuizAnswer {
  occasion?: string;
  vibe?: string;
  season?: string;
  intensity?: string;
  gender?: string;
}

const questions = [
  {
    id: "occasion",
    title: "What's the occasion?",
    subtitle: "Where will you be wearing this fragrance?",
    options: [
      { value: "daily", label: "Everyday Wear", emoji: "☀️", description: "Office, errands, casual outings" },
      { value: "date", label: "Date Night", emoji: "🌹", description: "Romantic evenings, dinner dates" },
      { value: "party", label: "Night Out", emoji: "🎉", description: "Clubs, parties, social events" },
      { value: "formal", label: "Formal Event", emoji: "👔", description: "Business meetings, ceremonies" },
    ],
  },
  {
    id: "vibe",
    title: "What vibe are you going for?",
    subtitle: "How do you want to feel and be perceived?",
    options: [
      { value: "fresh", label: "Fresh & Clean", emoji: "🌊", description: "Light, airy, invigorating" },
      { value: "warm", label: "Warm & Cozy", emoji: "🔥", description: "Comforting, inviting, intimate" },
      { value: "bold", label: "Bold & Powerful", emoji: "⚡", description: "Commanding, confident, memorable" },
      { value: "sweet", label: "Sweet & Playful", emoji: "🍯", description: "Gourmand, youthful, charming" },
    ],
  },
  {
    id: "season",
    title: "What season is it?",
    subtitle: "Fragrances perform differently in various climates",
    options: [
      { value: "summer", label: "Summer", emoji: "☀️", description: "Hot, humid days" },
      { value: "winter", label: "Winter", emoji: "❄️", description: "Cold, crisp weather" },
      { value: "spring", label: "Spring", emoji: "🌸", description: "Mild, blooming season" },
      { value: "fall", label: "Autumn", emoji: "🍂", description: "Cool, transitional weather" },
    ],
  },
  {
    id: "intensity",
    title: "How strong should it be?",
    subtitle: "How much projection and longevity do you prefer?",
    options: [
      { value: "light", label: "Subtle", emoji: "🌿", description: "Close to skin, intimate sillage" },
      { value: "moderate", label: "Moderate", emoji: "💨", description: "Noticeable but not overpowering" },
      { value: "strong", label: "Beast Mode", emoji: "🦁", description: "Projects heavily, lasts all day" },
    ],
  },
  {
    id: "gender",
    title: "Any preference on style?",
    subtitle: "Fragrance has no gender, but some lean a certain way",
    options: [
      { value: "men", label: "Masculine", emoji: "🏔️", description: "Woody, spicy, leathery" },
      { value: "women", label: "Feminine", emoji: "🌺", description: "Floral, fruity, powdery" },
      { value: "unisex", label: "No Preference", emoji: "✨", description: "I'm open to anything great" },
    ],
  },
];

function scoreFragrance(fragrance: any, answers: QuizAnswer): number {
  let score = 0;
  const notes = `${fragrance.topNotes || ""} ${fragrance.middleNotes || ""} ${fragrance.baseNotes || ""}`.toLowerCase();
  const desc = (fragrance.description || "").toLowerCase();

  // Occasion scoring
  if (answers.occasion === "daily") {
    if (notes.match(/citrus|bergamot|lemon|grapefruit|green|tea/)) score += 3;
    if (notes.match(/lavender|mint|cucumber/)) score += 2;
  } else if (answers.occasion === "date") {
    if (notes.match(/vanilla|musk|amber|rose|jasmine|oud/)) score += 3;
    if (notes.match(/tonka|sandalwood|patchouli/)) score += 2;
  } else if (answers.occasion === "party") {
    if (notes.match(/tobacco|rum|whiskey|incense|leather/)) score += 3;
    if (notes.match(/oud|amber|spice|cinnamon/)) score += 2;
  } else if (answers.occasion === "formal") {
    if (notes.match(/iris|vetiver|cedar|leather|suede/)) score += 3;
    if (notes.match(/bergamot|violet|neroli/)) score += 2;
  }

  // Vibe scoring
  if (answers.vibe === "fresh") {
    if (notes.match(/citrus|aquatic|marine|cucumber|mint|green/)) score += 3;
    if (notes.match(/bergamot|lemon|grapefruit|ozonic/)) score += 2;
  } else if (answers.vibe === "warm") {
    if (notes.match(/vanilla|amber|tonka|cinnamon|cardamom/)) score += 3;
    if (notes.match(/sandalwood|musk|caramel|honey/)) score += 2;
  } else if (answers.vibe === "bold") {
    if (notes.match(/oud|leather|tobacco|incense|smoke/)) score += 3;
    if (notes.match(/saffron|pepper|vetiver|patchouli/)) score += 2;
  } else if (answers.vibe === "sweet") {
    if (notes.match(/vanilla|caramel|praline|chocolate|honey/)) score += 3;
    if (notes.match(/fruit|berry|apple|peach|coconut/)) score += 2;
  }

  // Season scoring
  if (answers.season === "summer") {
    if (notes.match(/citrus|aquatic|coconut|fresh|light|marine/)) score += 2;
  } else if (answers.season === "winter") {
    if (notes.match(/oud|amber|vanilla|spice|tobacco|leather/)) score += 2;
  } else if (answers.season === "spring") {
    if (notes.match(/floral|green|rose|jasmine|lily|iris/)) score += 2;
  } else if (answers.season === "fall") {
    if (notes.match(/wood|cedar|sandalwood|cinnamon|apple|pumpkin/)) score += 2;
  }

  // Gender preference
  if (answers.gender && answers.gender !== "unisex") {
    if (fragrance.gender === answers.gender) score += 2;
    if (fragrance.gender === "unisex") score += 1;
  }

  // Intensity scoring
  if (answers.intensity === "light") {
    if (desc.match(/light|subtle|fresh|clean|delicate/)) score += 1;
  } else if (answers.intensity === "strong") {
    if (desc.match(/powerful|intense|beast|strong|heavy|projection/)) score += 1;
    if (notes.match(/oud|amber|musk|leather/)) score += 1;
  }

  return score;
}

export default function FragranceQuiz() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer>({});
  const [showResults, setShowResults] = useState(false);
  const { formatPrice } = useCurrency();
  const { addItem } = useCart();

  const { data: fragrances } = trpc.fragrance.list.useQuery();

  const recommendations = useMemo(() => {
    if (!fragrances || fragrances.length === 0) return [];
    const scored = fragrances
      .filter((f) => f.inStock === 1)
      .map((f) => ({ fragrance: f, score: scoreFragrance(f, answers) }))
      .sort((a, b) => b.score - a.score);
    return scored.slice(0, 6);
  }, [fragrances, answers, showResults]);

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    if (currentStep < questions.length - 1) {
      setTimeout(() => setCurrentStep((prev) => prev + 1), 300);
    } else {
      setTimeout(() => setShowResults(true), 300);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentStep(0);
    setShowResults(false);
  };

  const handleAddToCart = (fragrance: any) => {
    const price = fragrance.price5ml || fragrance.price10ml || fragrance.price30ml;
    const size = fragrance.price5ml ? "5ml" : fragrance.price10ml ? "10ml" : "30ml";
    addItem({
      fragranceId: fragrance.id,
      fragranceName: fragrance.name,
      brand: fragrance.brand,
      size,
      price: parseFloat(price),
      quantity: 1,
      imageUrl: fragrance.imageUrl,
    });
    toast.success(`${fragrance.name} added to cart`);
  };

  const currentQuestion = questions[currentStep];
  const progress = ((currentStep + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-12 max-w-3xl mx-auto">
        {!showResults ? (
          <>
            {/* Header */}
            <div className="text-center mb-8">
              <Sparkles className="w-10 h-10 text-gold mx-auto mb-3" />
              <h1 className="text-3xl font-serif text-foreground mb-2">Find Your Scent</h1>
              <p className="text-muted-foreground">
                Answer {questions.length} quick questions and we'll recommend the perfect fragrance for you.
              </p>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-muted rounded-full h-2 mb-8">
              <div
                className="bg-gold h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Question */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-serif text-foreground mb-2">
                    {currentQuestion.title}
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    {currentQuestion.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {currentQuestion.options.map((option) => {
                    const isSelected = answers[currentQuestion.id as keyof QuizAnswer] === option.value;
                    return (
                      <button
                        key={option.value}
                        onClick={() => handleAnswer(currentQuestion.id, option.value)}
                        className={`p-5 rounded-lg border text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
                          isSelected
                            ? "border-gold bg-gold/10 shadow-lg shadow-gold/10"
                            : "border-border hover:border-gold/50 bg-card"
                        }`}
                      >
                        <div className="text-2xl mb-2">{option.emoji}</div>
                        <h3 className="font-medium text-foreground mb-1">{option.label}</h3>
                        <p className="text-xs text-muted-foreground">{option.description}</p>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentStep === 0}
                className="border-border"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <span className="text-sm text-muted-foreground self-center">
                {currentStep + 1} of {questions.length}
              </span>
              {currentStep === questions.length - 1 && answers[currentQuestion.id as keyof QuizAnswer] && (
                <Button
                  onClick={() => setShowResults(true)}
                  className="bg-gold text-black hover:bg-gold/90"
                >
                  See Results
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Results */}
            <div className="text-center mb-10">
              <Sparkles className="w-10 h-10 text-gold mx-auto mb-3" />
              <h1 className="text-3xl font-serif text-foreground mb-2">Your Recommendations</h1>
              <p className="text-muted-foreground">
                Based on your preferences, here are the fragrances we think you'll love.
              </p>
            </div>

            {recommendations.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">
                  We don't have fragrances in our collection yet. Check back soon!
                </p>
                <Link href="/catalog">
                  <Button className="bg-gold text-black hover:bg-gold/90">
                    Browse All Fragrances
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.map(({ fragrance, score }, index) => (
                  <motion.div
                    key={fragrance.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-card border border-border rounded-lg overflow-hidden group hover:border-gold/50 transition-all duration-300"
                  >
                    {index === 0 && (
                      <div className="bg-gold text-black text-xs font-bold text-center py-1 uppercase tracking-wider">
                        Top Match
                      </div>
                    )}
                    {fragrance.imageUrl ? (
                      <div className="aspect-square bg-muted overflow-hidden">
                        <img
                          src={fragrance.imageUrl}
                          alt={fragrance.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div className="aspect-square bg-gradient-to-br from-gold/10 to-transparent flex items-center justify-center">
                        <ShoppingBag className="w-12 h-12 text-gold/40" />
                      </div>
                    )}
                    <div className="p-4">
                      <p className="text-xs text-gold uppercase tracking-wider mb-1">
                        {fragrance.brand}
                      </p>
                      <h3 className="text-base font-serif text-foreground mb-1">
                        {fragrance.name}
                      </h3>
                      <div className="flex items-center gap-1 mb-3">
                        {Array.from({ length: Math.min(5, Math.max(1, Math.round(score / 2))) }).map((_, i) => (
                          <div key={i} className="w-2 h-2 rounded-full bg-gold" />
                        ))}
                        <span className="text-xs text-muted-foreground ml-1">
                          {score >= 6 ? "Excellent" : score >= 4 ? "Great" : "Good"} match
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground mb-3">
                        From {formatPrice(parseFloat(fragrance.price5ml || fragrance.price10ml || fragrance.price30ml || "0"))}
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/fragrance/${fragrance.id}`} className="flex-1">
                          <Button variant="outline" className="w-full border-gold/50 text-gold hover:bg-gold/10 text-xs">
                            View Details
                          </Button>
                        </Link>
                        <Button
                          size="icon"
                          onClick={() => handleAddToCart(fragrance)}
                          className="bg-gold text-black hover:bg-gold/90"
                        >
                          <ShoppingBag className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Reset button */}
            <div className="text-center mt-10">
              <Button
                variant="outline"
                onClick={handleReset}
                className="border-gold/50 text-gold hover:bg-gold/10"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Retake Quiz
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
