import React, { useState } from "react";
import { User, Building, ArrowRight, ArrowLeft, Check, Sparkles, CreditCard, ShieldCheck } from "lucide-react";
import { ActorProfile, ActorStats } from "../types";

// Localized regions & cities for Ethiopia
export const ETHIOPIAN_REGIONS = [
  "Addis Ababa",
  "Hawassa",
  "Adama",
  "Bahir Dar",
  "Dire Dawa",
  "Jimma",
  "Mekelle",
  "Gondar"
];

// Addis Ababa sub-cities
export const ADDIS_SUB_CITIES = [
  "Bole",
  "Kirkos",
  "Yeka",
  "Arada",
  "Lideta",
  "Nifas Silk-Lafto",
  "Gullele",
  "Addis Ketema",
  "Kolfe Keranio",
  "Akaki Kality"
];

// Localized languages
export const ETHIOPIAN_LANGUAGES = [
  "Amharic",
  "Afaan Oromoo",
  "Tigrinya",
  "Somali",
  "Sidama",
  "Wolaytta",
  "Gurage",
  "English"
];

interface ActorWizardProps {
  initialEmail: string;
  onComplete: (data: {
    name: string;
    email: string;
    phone: string;
    region: string;
    subCity: string;
    languages: string[];
    playableAgeMin: number;
    playableAgeMax: number;
    specialTalents: string[];
  }) => void;
  onCancel: () => void;
}

export const ActorRegistrationWizard: React.FC<ActorWizardProps> = ({
  initialEmail,
  onComplete,
  onCancel
}) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState("+2519");
  const [region, setRegion] = useState("Addis Ababa");
  const [subCity, setSubCity] = useState("Bole");
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(["Amharic"]);
  const [playableAgeMin, setPlayableAgeMin] = useState(18);
  const [playableAgeMax, setPlayableAgeMax] = useState(30);
  const [talentsInput, setTalentsInput] = useState("Traditional Eskesta, Voice Acting");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Strictly validate phone number against Safaricom/Ethio Telecom (+2519... or +2517...)
  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Full Name is required";
    if (!email.trim() || !email.includes("@")) errs.email = "Please supply a valid email";
    
    // Validate Ethiopian phone logic
    // Accept +251 9... / +251 7... / 09... / 07... with total length constraints
    const cleanPhone = phone.replace(/[\s-]/g, "");
    const regex = /^(\+251[79]\d{8}|0[79]\d{8})$/;
    
    if (!regex.test(cleanPhone)) {
      errs.phone = "Must be valid Safaricom/Ethio Telecom format (+2519xxxxxxxx, +2517xxxxxxxx, 09xxxxxxxx, 07xxxxxxxx)";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLanguageToggle = (lang: string) => {
    setSelectedLanguages(prev =>
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
    );
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    setStep(prev => prev + 1);
  };

  const handlePrev = () => {
    setStep(prev => prev - 1);
  };

  const handleSubmit = () => {
    const parsedTalents = talentsInput
      .split(",")
      .map(t => t.trim())
      .filter(t => t.length > 0);

    onComplete({
      name,
      email,
      phone,
      region,
      subCity: region === "Addis Ababa" ? subCity : "",
      languages: selectedLanguages.length > 0 ? selectedLanguages : ["Amharic"],
      playableAgeMin,
      playableAgeMax,
      specialTalents: parsedTalents
    });
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-lg w-full shadow-2xl relative overflow-hidden" id="actor-registration-container">
      {/* Absolute glass accent */}
      <div className="absolute -top-24 -left-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header index */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold text-amber-500 tracking-wider">Performer Registration</span>
          <h3 className="text-xl font-black text-white mt-1">Join the Abyssinia Casting Ledger</h3>
        </div>
        <div className="text-right">
          <span className="text-xs font-mono font-bold text-zinc-500">Step {step} of 3</span>
          <div className="flex gap-1 mt-1">
            <span className={`w-3 h-1 rounded-full ${step >= 1 ? "bg-amber-500" : "bg-zinc-805"}`} />
            <span className={`w-3 h-1 rounded-full ${step >= 2 ? "bg-amber-500" : "bg-zinc-805"}`} />
            <span className={`w-3 h-1 rounded-full ${step >= 3 ? "bg-amber-500" : "bg-zinc-805"}`} />
          </div>
        </div>
      </div>

      {errors.form && <div className="p-3 bg-red-950/40 border border-red-900 text-red-400 text-xs rounded-xl mb-4">{errors.form}</div>}

      {/* Step 1: Base details */}
      {step === 1 && (
        <div className="flex flex-col gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Stage / Full Name</label>
            <input
              type="text"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none"
              placeholder="e.g. Selamawit Kebede"
              value={name}
              onChange={(e) => setName(e.target.value)}
              id="talent-reg-name"
            />
            {errors.name && <span className="text-[10px] text-red-500 font-medium block mt-1">{errors.name}</span>}
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Communication Email</label>
            <input
              type="email"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none"
              placeholder="e.g. selam@agency.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              id="talent-reg-email"
            />
            {errors.email && <span className="text-[10px] text-red-500 font-medium block mt-1">{errors.email}</span>}
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Ethiopian Mobile Line</label>
            <input
              type="text"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white placeholder-zinc-700 focus:border-amber-500 outline-none font-mono"
              placeholder="+2519XXXXXXXX or +2517XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              id="talent-reg-phone"
            />
            <span className="text-[9px] text-zinc-500 leading-tight block">
              Ethio Telecom (+2519 / 09) and Safaricom Ethiopia (+2517 / 07) formats are strictly accepted in the national casting index.
            </span>
            {errors.phone && <span className="text-[10px] text-red-500 font-medium block mt-1 leading-tight">{errors.phone}</span>}
          </div>
        </div>
      )}

      {/* Step 2: Location & Language */}
      {step === 2 && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Ethiopian Region/City</label>
              <select
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                id="talent-reg-region"
              >
                {ETHIOPIAN_REGIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {region === "Addis Ababa" && (
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Addis Sub-City</label>
                <select
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none"
                  value={subCity}
                  onChange={(e) => setSubCity(e.target.value)}
                  id="talent-reg-subcity"
                >
                  {ADDIS_SUB_CITIES.map((sc) => (
                    <option key={sc} value={sc}>{sc} Sub-city</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="space-y-1.5 mt-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Languages & Dialects (Select Multiple)</label>
            <div className="grid grid-cols-3 gap-2">
              {ETHIOPIAN_LANGUAGES.map((lang) => {
                const isSelected = selectedLanguages.includes(lang);
                return (
                  <button
                    key={lang}
                    onClick={() => handleLanguageToggle(lang)}
                    className={`p-2.5 rounded-xl border text-[11px] font-bold text-center transition-all cursor-pointer ${
                      isSelected
                        ? "bg-amber-500/20 border-amber-500 text-amber-400"
                        : "bg-zinc-950 border-zinc-805 text-zinc-400 hover:border-zinc-700"
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Metrics details */}
      {step === 3 && (
        <div className="flex flex-col gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Playable Age Range</label>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <span className="text-[9px] text-zinc-500 font-mono block mb-1">MIN AGE: {playableAgeMin}</span>
                <input
                  type="range"
                  min={1}
                  max={100}
                  className="w-full h-1 bg-zinc-950 appearance-none accent-amber-500"
                  value={playableAgeMin}
                  onChange={(e) => setPlayableAgeMin(parseInt(e.target.value, 10))}
                />
              </div>
              <div className="flex-1">
                <span className="text-[9px] text-zinc-500 font-mono block mb-1">MAX AGE: {playableAgeMax}</span>
                <input
                  type="range"
                  min={playableAgeMin}
                  max={100}
                  className="w-full h-1 bg-zinc-950 appearance-none accent-amber-500"
                  value={playableAgeMax}
                  onChange={(e) => setPlayableAgeMax(Math.max(playableAgeMin, parseInt(e.target.value, 10)))}
                />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Special Talents & Skill tags (Comma-separated)</label>
            <textarea
              rows={2}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none"
              placeholder="e.g. Traditional Eskesta, Voice Acting, Stage Fight, Swimming"
              value={talentsInput}
              onChange={(e) => setTalentsInput(e.target.value)}
              id="talent-reg-talents"
            />
            <span className="text-[10px] text-zinc-650 italic leading-tight block">
              Separate your traditional dance, singing voice, or special attributes using standard commas.
            </span>
          </div>

          <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-805 mt-2 flex gap-3 text-zinc-400">
            <ShieldCheck className="w-10 h-10 text-amber-500 shrink-0" />
            <div className="text-left">
              <h5 className="font-bold text-xs text-white">Abyssinia Media Trust Safeguard</h5>
              <p className="text-[10px] leading-relaxed mt-0.5">Your profile stats will be recorded in the dynamic database fallback sync to ensure robust server-side matching capability.</p>
            </div>
          </div>
        </div>
      )}

      {/* Button Controls */}
      <div className="flex items-center justify-between mt-8 pt-4 border-t border-zinc-800">
        <button
          onClick={step === 1 ? onCancel : handlePrev}
          className="px-4 py-2 text-xs font-bold text-zinc-500 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> {step === 1 ? "Cancel" : "Back"}
        </button>

        {step < 3 ? (
          <button
            onClick={handleNext}
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold text-xs py-2.5 px-5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-amber-500/10"
          >
            Next Step <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold text-xs py-2.5 px-5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-amber-500/10"
            id="btn-complete-actor-reg"
          >
            Complete Registration <Check className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};


interface DirectorWizardProps {
  initialEmail: string;
  onComplete: (directorData: {
    email: string;
    companyName: string;
    tin: string;
    focus: string;
  }) => void;
  onCancel: () => void;
}

export const DirectorRegistrationWizard: React.FC<DirectorWizardProps> = ({
  initialEmail,
  onComplete,
  onCancel
}) => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState(initialEmail);
  const [companyName, setCompanyName] = useState("");
  const [tin, setTin] = useState("");
  const [productionFocus, setProductionFocus] = useState("Film");
  const [billingEmail, setBillingEmail] = useState(initialEmail);
  const [billingPhone, setBillingPhone] = useState("+2519");
  const [errors, setErrors] = useState<Record<string, string>>({});

  React.useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === "chapa_payment" && e.data.status === "success") {
        onComplete({
          email,
          companyName,
          tin,
          focus: productionFocus
        });
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [email, companyName, tin, productionFocus, onComplete]);
  
  // Billing checkout state
  const [isInitializingPayment, setIsInitializingPayment] = useState(false);
  const [chapaCheckoutUrl, setChapaCheckoutUrl] = useState<string | null>(null);

  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!companyName.trim()) errs.companyName = "Company / Studio name is required";
    if (!tin.trim() || tin.length !== 10) errs.tin = "TIN number must be exactly 10 digits";
    if (!email.trim() || !email.includes("@")) errs.email = "Please supply a valid communication email";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    setStep(prev => prev + 1);
  };

  const handlePrev = () => {
    if (chapaCheckoutUrl) {
      setChapaCheckoutUrl(null);
      return;
    }
    setStep(prev => prev - 1);
  };

  // Triggers backend Chapa initialization
  const handlePay = async () => {
    setIsInitializingPayment(true);
    setErrors({});
    const transactionId = `tx-chapa-${Date.now()}`;
    
    try {
      const response = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: 1999, // Subscription fee of 1999 ETB
          currency: "ETB",
          email: billingEmail,
          first_name: companyName,
          mobile: billingPhone,
          tx_ref: transactionId
        })
      });
      const data = await response.json();
      if (data && data.status === "success") {
        setChapaCheckoutUrl(data.checkout_url);
      } else {
        throw new Error(data.message || "Failed to initialize standard Chapa route");
      }
    } catch (err: any) {
      console.error(err);
      setErrors({ form: `Payment connection error: ${err.message}. Running fallback sandbox checkout.` });
    } finally {
      setIsInitializingPayment(false);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-lg w-full shadow-2xl relative overflow-hidden" id="director-registration-container">
      {/* Absolute glass accent */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header index */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold text-amber-500 tracking-wider">Casting Director Workspace</span>
          <h3 className="text-xl font-black text-white mt-1">Studio Guild Verification</h3>
        </div>
        <div className="text-right">
          <span className="text-xs font-mono font-bold text-zinc-500">Step {step} of 2</span>
          <div className="flex gap-1 mt-1">
            <span className={`w-3 h-1 rounded-full ${step >= 1 ? "bg-amber-500" : "bg-zinc-805"}`} />
            <span className={`w-3 h-1 rounded-full ${step >= 2 ? "bg-amber-500" : "bg-zinc-805"}`} />
          </div>
        </div>
      </div>

      {errors.form && <div className="p-3 bg-amber-950/20 border border-amber-900/50 text-amber-400 text-[10px] rounded-xl mb-4 leading-tight">{errors.form}</div>}

      {/* Step 1: Corporate inputs */}
      {step === 1 && (
        <div className="flex flex-col gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Production House / Creator Name</label>
            <input
              type="text"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none"
              placeholder="e.g. Kana TV Guild Directors"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              id="director-reg-company"
            />
            {errors.companyName && <span className="text-[10px] text-red-500 font-medium block mt-1">{errors.companyName}</span>}
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Federal TIN verification Number (10 digits)</label>
            <input
              type="text"
              maxLength={10}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none font-mono"
              placeholder="e.g. 1048123955"
              value={tin}
              onChange={(e) => setTin(e.target.value.replace(/\D/g, ""))}
              id="director-reg-tin"
            />
            {errors.tin && <span className="text-[10px] text-red-500 font-medium block mt-1">{errors.tin}</span>}
            <span className="text-[9px] text-zinc-500 leading-tight block">Required by the Ethiopian Media Authority (EMA) to register production teams.</span>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Authorized Focal Email</label>
            <input
              type="email"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none"
              placeholder="focal@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              id="director-reg-email"
            />
            {errors.email && <span className="text-[10px] text-red-500 font-medium block mt-1">{errors.email}</span>}
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Production Focus</label>
            <select
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none"
              value={productionFocus}
              onChange={(e) => setProductionFocus(e.target.value)}
            >
              <option value="Film">Cinematographic Films</option>
              <option value="TV">TV Series & Shows</option>
              <option value="Theater">National Theater Drama</option>
              <option value="Commercial">Commercial Promotions</option>
            </select>
          </div>
        </div>
      )}

      {/* Step 2: Payment Plan Wall */}
      {step === 2 && (
        <div className="flex flex-col gap-4">
          {!chapaCheckoutUrl ? (
            <>
              <div className="bg-gradient-to-b from-zinc-950 to-zinc-900 border border-amber-500/20 rounded-2xl p-6 text-center shadow-xl relative overflow-hidden">
                <span className="text-[9px] uppercase font-mono font-extrabold text-amber-500 tracking-widest bg-amber-950/40 border border-amber-900 px-2 py-0.5 rounded-sm inline-block mb-3">Professional Licensing tier</span>
                <h4 className="text-xl font-black text-white">Full Casting Workspace Access</h4>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                  Unlock the full performing artists ledger, publish castings, receive self-tape records, and query AI Matrix Matching.
                </p>
                <div className="text-3xl font-black text-amber-400 mt-4 font-mono">
                  1,999 ETB <span className="text-xs text-zinc-500 font-normal">/ One-time Verificatio</span>
                </div>
                <div className="text-xs text-zinc-550 mt-1 uppercase font-mono font-semibold">ብር 1,999 \u1265\u122d</div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Billing Mobile line</label>
                  <input
                    type="text"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none font-mono"
                    placeholder="+2519XXXXXXXX"
                    value={billingPhone}
                    onChange={(e) => setBillingPhone(e.target.value)}
                  />
                  <span className="text-[9px] text-zinc-550 block">Registered Chapa-linked Telebirr or CBE Birr account number.</span>
                </div>

                <button
                  onClick={handlePay}
                  disabled={isInitializingPayment}
                  className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-black text-sm py-4.5 px-4 rounded-xl mt-2 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/10"
                  id="btn-trigger-chapa-init"
                >
                  {isInitializingPayment ? (
                    <>
                      <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></div>
                      Connecting Secure Bank Conduit...
                    </>
                  ) : (
                    <>
                      Pay License Casting Fee (1,999 ETB) <CreditCard className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center">
              <div className="w-full bg-zinc-950 border border-amber-500/20 rounded-2xl p-4 mb-4 flex items-center justify-between">
                <span className="text-xs text-zinc-300 font-mono font-medium">🛡️ Secure Payment Gateway Link active:</span>
                <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded font-mono font-bold animate-pulse">PENDING</span>
              </div>
              
              <div className="w-full h-112 bg-white rounded-2xl overflow-hidden border border-zinc-800 shadow-inner">
                <iframe
                  src={chapaCheckoutUrl}
                  className="w-full h-full border-none"
                  title="Chapa Secure Checkout Frame"
                  id="chapa-payment-iframe"
                />
              </div>

              <p className="text-[10px] text-zinc-500 text-center mt-3 leading-relaxed">
                Choose CBE Birr or Telebirr inside the secure mock sandbox to verify ledger credit validation instantly.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Button Controls */}
      <div className="flex items-center justify-between mt-8 pt-4 border-t border-zinc-800">
        <button
          onClick={handlePrev}
          disabled={step === 1 && !chapaCheckoutUrl}
          className="px-4 py-2 text-xs font-bold text-zinc-500 hover:text-white transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        {step === 1 ? (
          <button
            onClick={handleNext}
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold text-xs py-2.5 px-5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-amber-500/10"
          >
            Review Subscription Plan <ArrowRight className="w-4 h-4 text-zinc-950" />
          </button>
        ) : (
          <button
            onClick={onCancel}
            className="px-4 py-2 text-xs text-red-400 hover:text-red-300 font-bold transition-colors cursor-pointer"
          >
            Cancel Onboarding
          </button>
        )}
      </div>
    </div>
  );
};
