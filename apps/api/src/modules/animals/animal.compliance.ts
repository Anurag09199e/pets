import type { AnimalComplianceRules } from '@petworld/types';
import {
  ANIMAL_SPECIES,
  ANIMAL_TRANSPORT_MODES,
} from '@petworld/validators';
import { AppError } from '../../utils/appError.js';

// Restricted / prohibited wildlife terms (aligned with Indian Wildlife Protection Act
// principles and PetWorld animal welfare policies). Checked with word boundaries so
// legitimate domestic breeds (e.g. "Bengal cat") are not falsely rejected while
// "Bengal tiger" or protected wildlife species are strictly blocked.
const PROHIBITED_WILDLIFE_PATTERNS: ReadonlyArray<{ pattern: RegExp; label: string }> = [
  { pattern: /\b(tiger|tigers|bengal tiger|white tiger)\b/i, label: 'tiger' },
  { pattern: /\b(lion|lions|asiatic lion)\b/i, label: 'lion' },
  { pattern: /\b(leopard|panther|jaguar|cheetah|snow leopard|clouded leopard)\b/i, label: 'big cat' },
  { pattern: /\b(elephant|elephants)\b/i, label: 'elephant' },
  { pattern: /\b(pangolin|rhinoceros|rhino|hippopotamus)\b/i, label: 'protected megafauna/pangolin' },
  { pattern: /\b(primate|monkey|macaque|langur|loris|slow loris|gibbon|chimpanzee|orangutan)\b/i, label: 'primate' },
  { pattern: /\b(bear|sloth bear|wolf|wolves|jackal|hyena|wild dog|dhole|fox|red fox)\b/i, label: 'wild carnivore' },
  { pattern: /\b(deer|spotted deer|chital|sambar|blackbuck|chinkara|nilgai|gazelle|barking deer)\b/i, label: 'wild deer/antelope' },
  { pattern: /\b(peacock|peafowl|indian peacock|hornbill|vulture|eagle|falcon|hawk|owl|barn owl|crane|flamingo)\b/i, label: 'protected bird/raptor' },
  { pattern: /\b(rose[- ]ringed parakeet|alexandrine parakeet|plum[- ]headed parakeet|hill myna|myna|maina|munia|bulbul|koel|weaver bird)\b/i, label: 'protected native songbird/parakeet' },
  { pattern: /\b(cobra|king cobra|viper|krait|python|rock python|reticulated python|boa|anaconda|monitor lizard|chameleon|gecko|iguana|crocodile|gharial|alligator)\b/i, label: 'restricted reptile/venomous species' },
  { pattern: /\b(star tortoise|indian star tortoise|softshell turtle|flap[- ]shell turtle|roofed turtle|sea turtle|olive ridley)\b/i, label: 'protected turtle/tortoise' },
  { pattern: /\b(mongoose|otter|civet|palm civet|bat|flying fox|porcupine|wild boar)\b/i, label: 'protected wild mammal' },
  { pattern: /\b(hyacinth macaw|african grey|scarlet macaw)\b/i, label: 'CITES-restricted exotic bird' },
  { pattern: /\b(sea horse|seahorse|corals?|giant clam|whale|dolphin|dugong)\b/i, label: 'protected marine wildlife' },
];

export const PERMITTED_DOMESTIC_SPECIES = ANIMAL_SPECIES;
export const ALLOWED_LIVE_TRANSPORT_MODES = ANIMAL_TRANSPORT_MODES;

export function getComplianceRules(): AnimalComplianceRules {
  return {
    permittedSpecies: PERMITTED_DOMESTIC_SPECIES,
    allowedTransportModes: ALLOWED_LIVE_TRANSPORT_MODES,
    requiredForSubmission: [
      'Legally permitted companion species and breed',
      'At least one photo',
      'Valid Pet Shop License Number or Breeder Registration Number',
      'At least one veterinary document (health certificate or vaccination record)',
      'Compliant handover or live animal transport mode (no ordinary parcel shipping)',
    ],
    requiredForPublication: [
      'Wildlife clearance confirmed by admin',
      'Pet shop or breeder registration verified by admin',
      'Veterinary documents verified by admin',
      'Welfare-compliant handover/transport arrangement verified by admin',
    ],
    prohibitedNotice:
      'Prohibited wildlife, native protected species under the Wildlife Protection Act, and restricted exotic species are strictly blocked and may not be listed on PetWorld.',
  };
}

export function assertNotProhibitedWildlife(input: {
  species: string;
  breed: string;
  title?: string;
  description?: string;
}): void {
  const combinedText = [input.species, input.breed, input.title ?? '']
    .join(' ')
    .trim();

  for (const entry of PROHIBITED_WILDLIFE_PATTERNS) {
    if (entry.pattern.test(combinedText)) {
      throw new AppError(
        `Listing blocked: "${entry.label}" is classified as prohibited wildlife or a restricted species and cannot be listed on PetWorld.`,
        400,
        {
          errors: [
            {
              field: 'breed',
              message: `Prohibited/restricted wildlife detected (${entry.label}).`,
            },
          ],
        },
      );
    }
  }
}

export function hasSellerRegistrationNumber(compliance: {
  petShopLicenseNumber?: string;
  breederRegistrationNumber?: string;
}): boolean {
  return Boolean(
    compliance.petShopLicenseNumber?.trim() ||
      compliance.breederRegistrationNumber?.trim(),
  );
}

export function assertReadyForComplianceSubmission(listing: {
  species: string;
  breed: string;
  title: string;
  photos: Array<unknown>;
  veterinaryDocuments: Array<unknown>;
  transportOptions: Array<string>;
  compliance: {
    petShopLicenseNumber?: string;
    breederRegistrationNumber?: string;
  };
}): void {
  assertNotProhibitedWildlife({
    species: listing.species,
    breed: listing.breed,
    title: listing.title,
  });

  const errors: Array<{ field: string; message: string }> = [];

  if (!listing.photos.length) {
    errors.push({
      field: 'photos',
      message: 'At least one photo is required before submission',
    });
  }
  if (!hasSellerRegistrationNumber(listing.compliance)) {
    errors.push({
      field: 'complianceRegistration',
      message:
        'A valid petShopLicenseNumber or breederRegistrationNumber is required for commercial animal listings',
    });
  }
  if (!listing.veterinaryDocuments.length) {
    errors.push({
      field: 'veterinaryDocuments',
      message:
        'At least one veterinary document (health certificate or vaccination record) is required before compliance submission',
    });
  }
  if (!listing.transportOptions.length) {
    errors.push({
      field: 'transportOptions',
      message:
        'At least one compliant handover or certified pet transport option is required',
    });
  }

  if (errors.length > 0) {
    throw new AppError(
      'Listing does not meet mandatory compliance requirements for submission',
      400,
      { errors },
    );
  }
}
