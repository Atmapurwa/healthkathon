# Drug Interactions Feature

## Overview

The Drug Interactions feature helps users manage their medications and check for potential dangerous interactions when adding new medicines to their regimen.

## Features

### 1. Current Medications Management

- **Add Medications**: Users can add medicines with details including:
  - Medicine name
  - Dosage (e.g., 100mg, 10mg)
  - Frequency (e.g., Once daily, Twice daily)
  - Start date
  - Optional notes
- **View Medications**: All current medications are displayed in a searchable list with complete details

- **Remove Medications**: Users can remove medications they're no longer taking

- **Search**: Filter medications by name for quick access

### 2. Interaction Checking

- **Real-time Validation**: When adding a new medicine, the system automatically checks for interactions
- **Manual Checking**: Users can check if a medicine is safe before adding it to their list

- **Comprehensive Database**: Includes interactions for:
  - NSAIDs (Aspirin, Ibuprofen, Naproxen)
  - ACE Inhibitors (Lisinopril, Enalapril)
  - Anticoagulants (Warfarin)
  - Statins (Atorvastatin, Simvastatin)
  - SSRIs (Fluoxetine, Sertraline)
  - Antibiotics (Ciprofloxacin, Azithromycin)
  - And many more...

### 3. Severity Levels

The system categorizes interactions into three levels:

#### Critical (Red)

- Life-threatening interactions
- Combinations that should never be used together
- Examples: Benzodiazepines + Alcohol, Nitrates + ED medications

#### Moderate (Yellow)

- Significant interactions requiring monitoring
- May require dose adjustments
- Examples: ACE Inhibitors + NSAIDs, Warfarin + Antibiotics

#### Mild (Blue)

- Minor interactions
- Usually manageable with awareness
- Timing adjustments may be needed

### 4. Safety Features

- **Blocking Critical Interactions**: The system prevents adding medicines with critical interactions
- **Warning System**: Toast notifications alert users to potential issues
- **Detailed Information**: Each interaction shows:
  - Severity level
  - Affected medications
  - Category (e.g., NSAIDs, Anticoagulants)
  - Detailed description
  - Medical recommendations

## User Interface

### Layout

The interface is divided into two main tabs:

1. **Current Medications Tab**

   - Add new medicines via dialog
   - Search existing medicines
   - View complete medication list with details
   - Remove unwanted medicines

2. **Check Interactions Tab**
   - Input field for medicine name
   - Real-time interaction checking
   - Results display with severity indicators
   - Summary of current medications

### Visual Indicators

- **Green Alert**: No interactions found (safe)
- **Red Alert**: Critical interactions detected
- **Yellow Alert**: Moderate interactions detected
- **Blue Alert**: Informational notices

## Technical Implementation

### Database

Located in: `/src/lib/interactions-db.ts`

The interaction database includes:

- Drug name matching (handles brand/generic names)
- Comprehensive interaction rules
- Severity classifications
- Clinical recommendations

### Functions

- `findInteractions()`: Checks for interactions between drugs
- `getInteractionStats()`: Provides statistics on interaction severity
- `normalizeDrugName()`: Handles drug name variations

### Data Structure

```typescript
interface Medicine {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate?: string;
  notes?: string;
}

interface InteractionRule {
  drug1: string[];
  drug2: string[];
  severity: "critical" | "moderate" | "mild";
  description: string;
  recommendation: string;
  category?: string;
}
```

## Medical Disclaimer

⚠️ **Important Notice**

This tool provides general information about drug interactions and should NOT replace professional medical advice. Users should:

1. Always consult healthcare providers before starting, stopping, or changing medications
2. Inform all doctors about all medications being taken
3. Seek immediate medical attention for adverse reactions
4. Not rely solely on this tool for medication safety decisions

## Future Enhancements

### Planned Features

1. **AI Integration**: Use LLM to provide more contextual advice
2. **Export/Import**: Save and share medication lists
3. **Reminders Integration**: Link with medication reminders
4. **Medical History**: Connect with user's medical conditions
5. **Pharmacy API**: Verify drug information from pharmacy databases
6. **Multi-language Support**: Translations for global users
7. **Food Interactions**: Add food-drug interaction warnings
8. **Supplement Checking**: Include vitamins and supplements

### Database Expansion

- Add more drug combinations
- Include over-the-counter medications
- Add herbal supplements
- Include pregnancy/breastfeeding warnings
- Add age-specific considerations

## Usage Examples

### Example 1: Adding Aspirin

1. User clicks "Add Medicine"
2. Enters: Name: "Aspirin", Dosage: "100mg", Frequency: "Once daily"
3. System checks against existing medications
4. If user takes Ibuprofen: Shows CRITICAL warning
5. User can review and decide

### Example 2: Checking New Medicine

1. User goes to "Check Interactions" tab
2. Enters "Potassium" in search
3. If user takes Lisinopril: Shows MODERATE warning
4. User sees recommendation to monitor levels

### Example 3: Safe Addition

1. User checks "Metformin"
2. No interactions with current medicines
3. Green success message appears
4. User safely adds the medicine

## Support

For technical issues or medical concerns:

- Technical: Contact development team
- Medical: Consult your healthcare provider

## Version

Current Version: 1.0.0
Last Updated: November 14, 2025
