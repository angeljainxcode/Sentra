import type { Vehicle, VehicleModification } from '../types/sentra';
import { computeConfigurationDelta } from '../utils/sentraUtils';

export type EmergencyTypeId =
  | 'bleeding'
  | 'unconscious'
  | 'cpr'
  | 'fracture'
  | 'burns'
  | 'head_neck'
  | 'ev_fire'
  | 'gas_leak';

export interface FirstAidProtocol {
  id: EmergencyTypeId;
  title: string;
  titleHi: string;
  shortLabel: string;
  shortLabelHi: string;
  subtitle: string;
  subtitleHi: string;
  urgency: 'urgent' | 'amber' | 'info';
  whenToUse: string;
  whenToUseHi: string;
  steps: string[];
  stepsHi: string[];
  warnings: string[];
  warningsHi: string[];
  hasCprPacer?: boolean;
  vehicleTip?: (vehicle: Vehicle, mods: VehicleModification[]) => string | null;
}

export const FIRST_AID_PROTOCOLS: FirstAidProtocol[] = [
  {
    id: 'bleeding',
    title: 'Heavy Bleeding Control',
    titleHi: 'तेज़ खून बहना रोकना',
    shortLabel: 'Heavy Bleeding',
    shortLabelHi: 'तेज़ रक्तस्राव',
    subtitle: 'Firm direct pressure & sterile bandage',
    subtitleHi: 'सीधा दबाव और साफ़ पट्टी',
    urgency: 'urgent',
    whenToUse: 'Use for active cuts or bleeding once the scene is safe from traffic or fire.',
    whenToUseHi: 'जगह सुरक्षित होने पर किसी भी तेज़ कट या खून बहने के लिए।',
    steps: [
      'Call 112 immediately for severe, spurting, or heavy bleeding.',
      'Use gloves or a clean cloth barrier if available.',
      'Press firmly straight down on the wound with a sterile pad or clean cloth.',
      'Keep pressing for 10–15 minutes without lifting the first cloth.',
      'If blood soaks through, place another pad on top — do not remove the first.',
      'Wrap snugly with a clean bandage once bleeding slows.',
    ],
    stepsHi: [
      'तेज़ खून बहने पर तुरंत 112 पर कॉल करें।',
      'यदि उपलब्ध हो तो दस्ताने या साफ़ कपड़े का उपयोग करें।',
      'घाव पर साफ़ कपड़ा या पट्टी रखकर सीधा और मज़बूत दबाव दें।',
      '10–15 मिनट तक कपड़े को हटाए बिना दबाव बनाए रखें।',
      'यदि कपड़ा भीग जाए तो उसके ऊपर दूसरा कपड़ा रखें — पहला न हटाएं।',
      'खून धीमा होने पर साफ़ पट्टी से हल्के से कसकर बाँध दें।',
    ],
    warnings: [
      'Never pull out deeply embedded objects (glass, metal) — pad around them.',
      'Follow emergency dispatcher instructions for life-threatening bleeding.',
    ],
    warningsHi: [
      'घाव में फंसी काँच या धातु की वस्तु कभी बाहर न खींचें।',
      'गंभीर रक्तस्राव में 112 डिस्पैचर के निर्देश मानें।',
    ],
  },
  {
    id: 'unconscious',
    title: 'Unconscious Person',
    titleHi: 'बेहोश व्यक्ति',
    shortLabel: 'Unconscious',
    shortLabelHi: 'बेहोश',
    subtitle: 'Escalate to 112 & check breathing safely',
    subtitleHi: '112 को सूचना और श्वास की जाँच',
    urgency: 'urgent',
    whenToUse: 'When a person does not wake up or respond to voice or a gentle shoulder tap.',
    whenToUseHi: 'जब व्यक्ति आवाज़ या कंधे पर हल्के स्पर्श से प्रतिक्रिया न दे।',
    steps: [
      'Ensure the scene is safe from traffic, smoke, or electrical hazard first.',
      'Call 112 immediately on speaker mode.',
      'Tap the shoulder gently and shout, "Are you okay?"',
      'Look for normal chest rise for up to 10 seconds (occasional gasping is NOT normal breathing).',
      'If breathing normally, monitor closely and avoid moving them unnecessarily after a crash.',
      'If NOT breathing normally, switch to the CPR / Breathing guide immediately.',
    ],
    stepsHi: [
      'पहले ट्रैफ़िक, धुएँ या बिजली के खतरे से सुरक्षा सुनिश्चित करें।',
      'तुरंत स्पीकर मोड पर 112 पर कॉल करें।',
      'कंधे को हल्के से थपथपाएँ और पूछें — "क्या आप ठीक हैं?"',
      '10 सेकंड तक सामान्य साँस और छाती के उठने की जाँच करें।',
      'यदि सामान्य साँस चल रही है, तो निगरानी रखें और बिना ज़रूरत न हिलाएँ।',
      'यदि सामान्य साँस नहीं है, तो तुरंत CPR गाइड पर जाएँ।',
    ],
    warnings: [
      'Do not give food or water to an unconscious person.',
      'Do not move a crash victim unnecessarily unless there is immediate danger (fire/traffic).',
    ],
    warningsHi: [
      'बेहोश व्यक्ति को पानी या कुछ खाने को न दें।',
      'आग या तुरंत खतरे के बिना घायल व्यक्ति को न हिलाएँ।',
    ],
  },
  {
    id: 'cpr',
    title: 'Breathing Emergency / CPR',
    titleHi: 'साँस न आना / CPR',
    shortLabel: 'Breathing / CPR',
    shortLabelHi: 'साँस / CPR',
    subtitle: 'Dispatcher-guided CPR + 110 BPM pacer',
    subtitleHi: '110 BPM गति गाइड के साथ CPR',
    urgency: 'urgent',
    whenToUse: 'Only if unresponsive and NOT breathing normally (gasping is not normal breathing).',
    whenToUseHi: 'केवल जब व्यक्ति बेहोश हो और सामान्य साँस न ले रहा हो।',
    steps: [
      'Call 112 on speaker immediately and follow dispatcher-guided CPR instructions.',
      'Lay the person flat on a firm surface.',
      'Place heel of one hand on the centre of the chest; interlock other hand on top.',
      'Push straight down ~5–6 cm at 100–120 compressions/min (follow the visual pacer).',
      'Let the chest fully rise between compressions.',
      'Apply an AED as soon as one arrives and follow its voice prompts.',
    ],
    stepsHi: [
      'तुरंत 112 पर स्पीकर से कॉल करें और डिस्पैचर के निर्देश मानें।',
      'व्यक्ति को सख्त और समतल सतह पर सीधा लिटाएँ।',
      'एक हाथ की एड़ी छाती के बीच में रखें और दूसरा हाथ उसके ऊपर लॉक करें।',
      '5–6 सेमी गहराई से 100–120 प्रति मिनट की गति से दबाएँ (नीचे पेसर देखें)।',
      'हर बार दबाने के बाद छाती को पूरा ऊपर आने दें।',
      'AED मिलते ही उसका उपयोग करें और उसकी आवाज़ के निर्देश सुनें।',
    ],
    warnings: [
      'Do not stop compressions until trained responders take over or normal breathing returns.',
    ],
    warningsHi: [
      'प्रशिक्षित मदद आने या सामान्य साँस लौटने तक दबाव न रोकें।',
    ],
    hasCprPacer: true,
    vehicleTip: (v) =>
      v.propulsion_type === 'Electric'
        ? `EV active (${v.registration_number}): Ensure person is clear of smoke, leaking fluids, or damaged high-voltage areas.`
        : null,
  },
  {
    id: 'fracture',
    title: 'Suspected Fracture / Sprain',
    titleHi: 'संभावित हड्डी टूटना',
    shortLabel: 'Possible Fracture',
    shortLabelHi: 'हड्डी टूटना',
    subtitle: 'Prevent unnecessary movement & await help',
    subtitleHi: 'हिलाएँ नहीं, सहारा देकर मदद का इंतज़ार करें',
    urgency: 'amber',
    whenToUse: 'If a limb looks deformed, severely swollen, or painful to move after impact.',
    whenToUseHi: 'जब चोट के बाद हाथ-पैर में तेज़ दर्द, सूजन या टेढ़ापन दिखे।',
    steps: [
      'Keep the person still and calm — ask them not to move the injured area.',
      'Call 112 or arrange medical transport for serious injuries.',
      'Support the injured area gently where it lies using soft clothing or padding.',
      'Control any open bleeding around the area with gentle clean dressing (no hard pressure on protruding bone).',
    ],
    stepsHi: [
      'व्यक्ति को शांत रखें और चोट वाले हिस्से को हिलाने से रोकें।',
      'गंभीर चोट के लिए 112 पर कॉल करें।',
      'कपड़े या मुलायम चीज़ से अंग को उसी स्थिति में सहारा दें।',
      'यदि खुला घाव हो तो हल्की साफ़ पट्टी रखें — बाहर निकली हड्डी पर ज़ोर न दें।',
    ],
    warnings: [
      'Never try to straighten or reset a suspected broken bone.',
      'Do not move crash victims unless there is immediate danger.',
    ],
    warningsHi: [
      'टूटी हुई संभावित हड्डी को सीधा करने की कोशिश कभी न करें।',
      'तुरंत खतरे के बिना घायल को स्थान से न हटाएँ।',
    ],
  },
  {
    id: 'burns',
    title: 'Burns (Heat / Friction)',
    titleHi: 'जलने का प्राथमिक उपचार',
    shortLabel: 'Burns',
    shortLabelHi: 'जलना',
    subtitle: 'Cool water for 20 min & non-stick cover',
    subtitleHi: '20 मिनट ठंडा पानी व साफ़ ढँकाव',
    urgency: 'amber',
    whenToUse: 'For surface heat or friction burns once safe from fire/smoke.',
    whenToUseHi: 'आग और धुएँ से सुरक्षित होने के बाद जलने के लिए।',
    steps: [
      'Move away from fire, hot surfaces, or steam if safe.',
      'Cool the burn gently under cool (not ice-cold) running water for 20 minutes.',
      'Remove loose jewellery near the area only if not stuck to skin.',
      'Cover loosely with a clean non-stick dressing or sterile cling film.',
    ],
    stepsHi: [
      'यदि सुरक्षित हो तो आग, गरम सतह या भाप से दूर हटें।',
      'जले हुए हिस्से पर 20 मिनट तक साफ़ ठंडा (बर्फ़ीला नहीं) पानी डालें।',
      'त्वचा से चिपके न हों तो पास के ढीले आभूषण हटा दें।',
      'साफ़ नॉन-स्टिक कपड़े या पट्टी से हल्के से ढँक दें।',
    ],
    warnings: [
      'Do NOT apply ice, butter, toothpaste, oil, or ointments.',
      'Do NOT pop blisters. Call 112 for large, deep, chemical, or electrical burns.',
    ],
    warningsHi: [
      'बर्फ़, मक्खन, टूथपेस्ट, तेल या मलहम बिल्कुल न लगाएँ।',
      'छालों को न फोड़ें। बड़े, रासायनिक या बिजली के जलने पर 112 पर कॉल करें।',
    ],
  },
  {
    id: 'head_neck',
    title: 'Head, Neck or Vehicle Hazard',
    titleHi: 'सिर / गर्दन चोट व वाहन खतरा',
    shortLabel: 'Head / Hazard',
    shortLabelHi: 'सिर / खतरा',
    subtitle: 'No unnecessary movement + EV / LPG caution',
    subtitleHi: 'गर्दन न हिलाएँ · EV / LPG सावधानी',
    urgency: 'urgent',
    whenToUse: 'High-impact crash, neck/back pain, helmeted rider, or smoke/EV/gas hazard.',
    whenToUseHi: 'तेज़ टक्कर, गर्दन/पीठ दर्द, धुआँ या EV/गैस खतरे के समय।',
    steps: [
      'Prioritise 112 emergency help immediately and describe the vehicle propulsion type.',
      'Advise conscious victims to keep their head, neck, and spine still.',
      'If smoke, fire, or gas odour appears, move able people upwind to a safe distance.',
      'Do NOT touch or cut orange high-voltage cables or aftermarket gas cylinders.',
      'Wait for trained responders to handle immobilisation and extrication.',
    ],
    stepsHi: [
      'तुरंत 112 को सूचना दें और वाहन का ईंधन प्रकार (EV / पेट्रोल / LPG) बताएँ।',
      'होश में मौजूद घायल को सिर, गर्दन और पीठ स्थिर रखने को कहें।',
      'धुआँ, आग या गैस की गंध होने पर सक्षम लोगों को हवा की विपरीत दिशा में दूर ले जाएँ।',
      'नारंगी हाई-वोल्टेज केबल या गैस सिलेंडर को कभी न छुएँ या काटें।',
      'सुरक्षित बाहर निकालने का काम प्रशिक्षित बचाव दल पर छोड़ दें।',
    ],
    warnings: [
      'Never remove a motorcycle helmet unless trained or strictly instructed by emergency dispatch.',
      'Do not lean in front of undeployed airbags.',
    ],
    warningsHi: [
      'बिना प्रशिक्षण या डिस्पैचर निर्देश के हेलमेट न उतारें।',
      'न खुले एयरबैग के ठीक सामने न झुकें।',
    ],
    vehicleTip: (v, mods) => {
      const hasGas = mods.some(
        (m) => m.declared_value.toLowerCase().includes('lpg') || m.declared_value.toLowerCase().includes('cng')
      );
      if (hasGas) return `ALERT (${v.registration_number}): UNVERIFIED owner-reported LPG/CNG conversion declared!`;
      if (v.propulsion_type === 'Electric' || v.propulsion_type === 'Hybrid') {
        return `EV/HYBRID (${v.registration_number}): High-voltage battery present. Do not touch orange cables.`;
      }
      return `Active vehicle (${v.registration_number}): Baseline ${v.propulsion_type}. Confirm physically.`;
    },
  },
];

export interface AssistantReply {
  text: string;
  textHi: string;
  suggestedProtocol?: EmergencyTypeId;
  handoverTag?: string;
}

export function getLocalAssistantReply(
  rawQuery: string,
  lang: 'en' | 'hi',
  context: {
    vehicle: Vehicle;
    mods: VehicleModification[];
    declaredCount: number;
    locatedCount: number;
    unaccountedCount: number;
  }
): AssistantReply {
  const q = rawQuery.toLowerCase().trim();
  const hasGas = context.mods.some(
    (m) => m.declared_value.toLowerCase().includes('lpg') || m.declared_value.toLowerCase().includes('cng')
  );
  const warnings = context.mods.filter((m) => computeConfigurationDelta(m).requiresResponderWarning);

  // Extract simple count mention for voice-to-handover tagging
  const countMatch = q.match(/\b(\d+|one|two|three|four|five)\s*(people|person|injured|hurt|trapped|log|ghayal)\b/);
  const handoverTag = countMatch
    ? `Spoken report: "${rawQuery.trim()}"`
    : undefined;

  if (q.includes('cpr') || q.includes('breath') || q.includes('saans') || q.includes('साँस') || q.includes('compress')) {
    return {
      text: 'Call 112 on speaker first. Is the person unresponsive and not breathing normally? If yes, push hard and fast in the centre of the chest (5–6 cm, 100–120/min). Use the live pacer in the Breathing / CPR card.',
      textHi: 'पहले 112 पर स्पीकर से कॉल करें। क्या व्यक्ति बेहोश है और सामान्य साँस नहीं ले रहा? यदि हाँ, तो छाती के बीच में 100–120/मिनट की गति से दबाएँ।',
      suggestedProtocol: 'cpr',
      handoverTag: handoverTag ?? 'Bystander asked about breathing / CPR.',
    };
  }

  if (q.includes('bleed') || q.includes('blood') || q.includes('bandaid') || q.includes('bandage') || q.includes('cut') || q.includes('khoon') || q.includes('खून')) {
    return {
      text: 'Call 112 for heavy bleeding. Press a clean cloth firmly straight on the wound for 10–15 minutes. Do not remove the first soaked cloth — add another on top. Never pull out embedded objects.',
      textHi: 'तेज़ खून बहने पर 112 को कॉल करें। साफ़ कपड़े से घाव पर 10–15 मिनट सीधा दबाव दें। भीगा कपड़ा न हटाएँ, ऊपर दूसरा रखें।',
      suggestedProtocol: 'bleeding',
      handoverTag: handoverTag ?? 'Bystander reported bleeding / wound.',
    };
  }

  if (q.includes('unconscious') || q.includes('behosh') || q.includes('बेहोश') || q.includes('not waking')) {
    return {
      text: 'Call 112 immediately on speaker. Tap their shoulder gently and check for normal chest rise for 10 seconds. Do not give water or move them unless in immediate danger.',
      textHi: 'तुरंत 112 पर कॉल करें। कंधा थपथपाएँ और 10 सेकंड सामान्य साँस जाँचें। पानी न दें और बिना खतरे के न हिलाएँ।',
      suggestedProtocol: 'unconscious',
      handoverTag: handoverTag ?? 'Bystander reported unconscious person.',
    };
  }

  if (q.includes('fracture') || q.includes('broken') || q.includes('bone') || q.includes('haddi') || q.includes('हड्डी')) {
    return {
      text: 'Keep the person still and support the injured area gently where it lies. Never try to straighten a broken bone. Call 112 for transport.',
      textHi: 'घायल को स्थिर रखें और चोट वाले हिस्से को सहारा दें। हड्डी को सीधा करने की कोशिश न करें। 112 पर कॉल करें।',
      suggestedProtocol: 'fracture',
      handoverTag: handoverTag ?? 'Possible fracture reported by bystander.',
    };
  }

  if (q.includes('burn') || q.includes('jal') || q.includes('जल')) {
    return {
      text: 'Cool the burn under cool (not ice-cold) running water for 20 minutes, then cover loosely with clean non-stick cloth. Never use ice, butter, or toothpaste.',
      textHi: 'जले हिस्से पर 20 मिनट ठंडा पानी डालें और साफ़ कपड़े से हल्के से ढँक दें। बर्फ़, मक्खन या टूथपेस्ट न लगाएँ।',
      suggestedProtocol: 'burns',
      handoverTag: handoverTag ?? 'Burn injury reported by bystander.',
    };
  }

  if (q.includes('ev') || q.includes('fire') || q.includes('smoke') || q.includes('battery') || q.includes('lpg') || q.includes('cng') || q.includes('gas') || q.includes('neck') || q.includes('head') || q.includes('aag') || q.includes('आग')) {
    const hazardMsg = hasGas
      ? `Warning: ${context.vehicle.registration_number} has an UNVERIFIED LPG/CNG modification declared.`
      : `${context.vehicle.registration_number} is registered as ${context.vehicle.propulsion_type}.`;
    return {
      text: `${hazardMsg} Keep distance upwind if smoke or odour is present. Do not touch orange HV cables or gas tanks. Wait for trained responders.`,
      textHi: `${hazardMsg} धुआँ या गंध हो तो हवा की उल्टी दिशा में दूर जाएँ। नारंगी केबल या गैस टैंक न छुएँ।`,
      suggestedProtocol: 'head_neck',
      handoverTag: handoverTag ?? 'Vehicle / fire / neck hazard flagged by bystander.',
    };
  }

  if (q.includes('who') || q.includes('occupant') || q.includes('missing') || q.includes('unaccounted') || q.includes('people') || q.includes('injured') || q.includes('ghayal')) {
    return {
      text: `${context.vehicle.registration_number}: ${context.declaredCount} declared, ${context.locatedCount} located, ${context.unaccountedCount} unaccounted for (not confirmed). I have noted your report for the Handover summary. Is anyone bleeding heavily or not breathing normally?`,
      textHi: `${context.vehicle.registration_number}: ${context.declaredCount} घोषित, ${context.locatedCount} मिले, ${context.unaccountedCount} की पुष्टि शेष। आपकी रिपोर्ट हैंडओवर में जुड़ गई है।`,
      handoverTag: handoverTag ?? `Bystander note: "${rawQuery.trim()}"`,
    };
  }

  return {
    text:
      lang === 'hi'
        ? `Sentra ऑफ़लाइन गाइड: आप पूछ सकते हैं — तेज़ खून बहना, बेहोश व्यक्ति, CPR, हड्डी टूटना, जलना, या ${context.vehicle.registration_number} के खतरे। क्या कोई गंभीर खतरा है?`
        : `Sentra offline guide: ${warnings.length > 0 ? `${warnings.length} unverified vehicle delta(s) on ${context.vehicle.registration_number}. ` : ''}First, is anyone in immediate danger from fire, traffic, or heavy bleeding? You can also ask about CPR, bandaging, burns, or fractures.`,
    textHi: `Sentra ऑफ़लाइन गाइड: क्या आग, ट्रैफ़िक या तेज़ रक्तस्राव का तुरंत खतरा है? आप CPR, पट्टी, जलना या हड्डी टूटने के बारे में पूछ सकते हैं।`,
    handoverTag,
  };
}
