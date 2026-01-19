# Testing Guide

## Quick Start Testing

### 1. Setup
```bash
# Run setup script (Windows)
setup.bat

# Or manually
npm run install-all

# Add your Gemini API key to .env
GEMINI_API_KEY=your_key_here
```

### 2. Start Application
```bash
# Windows
start.bat

# Or manually
npm run dev
```

### 3. Access Application
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

---

## Feature Testing

### 1. AI FIR Assistant

**Test Case 1: Voice Recording Simulation**
1. Navigate to FIR Assistant page
2. Click the microphone button
3. Wait 3 seconds for simulated recording
4. Verify transcription appears
5. Click "Generate FIR Document"
6. Verify FIR is generated with proper formatting
7. Test download functionality

**Test Case 2: Manual Text Entry**
1. Type incident details manually in transcription box
2. Click "Generate FIR Document"
3. Verify AI generates proper FIR format
4. Check for sections: FIR Number, Date/Time, Location, etc.

**Sample Input:**
```
I want to report a theft. My mobile phone was stolen from my bag at the market around 3 PM today. The phone is a Samsung Galaxy S21, black color. I was at Connaught Place market when I noticed it missing. The suspect was a male, approximately 25 years old, wearing a red shirt.
```

**Expected Output:**
- Properly formatted FIR document
- All details extracted and organized
- Relevant IPC sections suggested
- Professional language and structure

---

### 2. Legal Query Assistant

**Test Case 1: IPC Section Query**
1. Navigate to Legal Query page
2. Type: "What section applies to vehicle theft?"
3. Verify AI responds with relevant IPC sections
4. Check response includes Section 379 (Theft)

**Test Case 2: Procedure Query**
1. Ask: "What is the procedure for filing an FIR?"
2. Verify detailed procedural response
3. Check for step-by-step guidance

**Test Case 3: Conversation Context**
1. Ask: "What is IPC Section 302?"
2. Follow up: "What is the punishment for this?"
3. Verify AI maintains context from previous question

**Sample Queries:**
- "Difference between IPC 302 and 304?"
- "Bail provisions for non-bailable offenses?"
- "What is the procedure for arrest without warrant?"
- "Sections applicable in domestic violence cases?"
- "What is CrPC Section 41A?"

**Expected Behavior:**
- Accurate legal information
- Relevant IPC/CrPC sections cited
- Professional tone
- Context awareness in conversations

---

### 3. Case Summarizer

**Test Case 1: Text File Upload**
1. Navigate to Case Summarizer page
2. Upload `sample-data/sample-case.txt`
3. Click "Analyze Document"
4. Verify summary includes:
   - Executive Summary
   - Key Suspects
   - Timeline
   - Evidence
   - Recommended Actions

**Test Case 2: PDF Upload**
1. Create a PDF version of sample case
2. Upload and analyze
3. Verify proper text extraction
4. Check summary quality

**Test Case 3: Download Summary**
1. After analysis, click "Download Summary"
2. Verify file downloads correctly
3. Check content is readable

**Expected Output Sections:**
1. **Executive Summary**: 2-3 sentence overview
2. **Key Suspects**: Names and descriptions
3. **Timeline**: Chronological events
4. **Important Evidence**: List of evidence items
5. **Recommended Actions**: Next steps for investigation

---

### 4. Vehicle Number Plate Identifier

**Test Case 1: Mock Database Lookup**
1. Navigate to Vehicle Identifier page
2. Create a simple image with text "DL01AB1234"
3. Upload the image
4. Click "Identify Number Plate"
5. Verify owner information displays:
   - Owner: Rajesh Kumar
   - Address: New Delhi
   - Status: Active

**Test Case 2: Stolen Vehicle Alert**
1. Create image with text "TN04GH3456"
2. Upload and identify
3. Verify red alert appears for stolen vehicle
4. Check alert message is prominent

**Test Case 3: Unknown Plate**
1. Upload image with random plate number
2. Verify "Not Found" message
3. Check graceful error handling

**Mock Database Entries:**
- DL01AB1234 → Rajesh Kumar (Active)
- MH02CD5678 → Priya Sharma (Active)
- KA03EF9012 → Amit Patel (Active)
- TN04GH3456 → Lakshmi Iyer (Stolen) ⚠️

**Note:** OCR accuracy depends on image quality. For testing, use clear images with readable text.

---

### 5. Duty Scheduler

**Test Case 1: Basic Schedule Generation**
1. Navigate to Duty Scheduler page
2. Add officers:
   - Constable Rajesh
   - Constable Priya
   - Constable Amit
3. Set start date: Today
4. Set duration: 7 days
5. Select workload: Medium
6. Click "Generate Schedule"
7. Verify schedule displays with fair distribution

**Test Case 2: With Holidays**
1. Add 3 officers
2. Add holiday dates (e.g., Republic Day)
3. Generate schedule
4. Verify holidays are respected in schedule

**Test Case 3: Different Workload Levels**
1. Test with "Light" workload
2. Test with "Heavy" workload
3. Compare shift distributions

**Test Case 4: Download Schedule**
1. Generate schedule
2. Click "Download Schedule"
3. Verify JSON file downloads
4. Check file contains all schedule data

**Expected Behavior:**
- Fair distribution of shifts
- No officer overworked
- Holidays respected
- All shifts covered
- Readable schedule format

---

## API Testing

### Using cURL (Windows PowerShell)

**1. Health Check**
```powershell
curl http://localhost:3001/health
```

**2. FIR Generation**
```powershell
$body = @{
    transcription = "Report of theft at market"
} | ConvertTo-Json

curl -Method POST -Uri http://localhost:3001/api/fir/generate -Body $body -ContentType "application/json"
```

**3. Legal Query**
```powershell
$body = @{
    question = "What is IPC Section 302?"
    history = @()
} | ConvertTo-Json

curl -Method POST -Uri http://localhost:3001/api/legal/query -Body $body -ContentType "application/json"
```

**4. Schedule Generation**
```powershell
$body = @{
    officers = @("Officer1", "Officer2", "Officer3")
    holidays = @()
    workload = "medium"
    startDate = "2024-01-20"
    duration = 7
} | ConvertTo-Json

curl -Method POST -Uri http://localhost:3001/api/schedule/generate -Body $body -ContentType "application/json"
```

---

## Accessibility Testing

### Keyboard Navigation
1. Use Tab key to navigate through all interactive elements
2. Use Enter/Space to activate buttons
3. Use Escape to close modals
4. Verify focus indicators are visible

### Screen Reader Testing
1. Enable Windows Narrator (Win + Ctrl + Enter)
2. Navigate through each page
3. Verify all elements are announced
4. Check form labels are read correctly

### Visual Testing
1. Zoom to 200% (Ctrl + Mouse Wheel)
2. Verify layout doesn't break
3. Check text remains readable
4. Test high contrast mode (Windows Settings)

### Color Contrast
1. Use browser DevTools
2. Check contrast ratios meet WCAG AA (4.5:1)
3. Verify no information conveyed by color alone

---

## Performance Testing

### Load Testing
1. Open browser DevTools (F12)
2. Go to Network tab
3. Test each feature
4. Check response times:
   - API calls: < 2 seconds
   - Page loads: < 1 second
   - File uploads: < 5 seconds

### Memory Testing
1. Open Performance tab in DevTools
2. Record while using application
3. Check for memory leaks
4. Verify smooth animations

---

## Browser Compatibility

Test on:
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Edge 90+
- ✅ Safari 14+ (if available)

### Mobile Testing
1. Open DevTools (F12)
2. Toggle device toolbar (Ctrl + Shift + M)
3. Test on different screen sizes:
   - Mobile: 375x667 (iPhone SE)
   - Tablet: 768x1024 (iPad)
   - Desktop: 1920x1080

---

## Error Handling Testing

### Network Errors
1. Disconnect internet
2. Try to use features
3. Verify error messages are user-friendly
4. Reconnect and verify recovery

### Invalid Input
1. Submit empty forms
2. Upload invalid file types
3. Enter malformed data
4. Verify validation messages

### API Errors
1. Use invalid API key
2. Verify error handling
3. Check user-friendly error messages

---

## Security Testing

### Input Validation
1. Try SQL injection patterns
2. Test XSS attempts
3. Upload malicious files
4. Verify all inputs are sanitized

### File Upload Security
1. Try uploading executable files
2. Test oversized files (>10MB)
3. Verify file type validation
4. Check file size limits

---

## Automated Testing (Future)

### Unit Tests
```bash
# Frontend
cd client
npm test

# Backend
npm test
```

### E2E Tests
```bash
# Using Playwright/Cypress
npm run test:e2e
```

---

## Bug Reporting Template

When reporting bugs, include:

```
**Bug Title:** [Brief description]

**Steps to Reproduce:**
1. Go to...
2. Click on...
3. See error

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happens]

**Screenshots:**
[If applicable]

**Environment:**
- Browser: Chrome 120
- OS: Windows 11
- Node Version: 18.17.0

**Console Errors:**
[Any error messages]
```

---

## Test Checklist

Before deployment, verify:

- [ ] All features work as expected
- [ ] No console errors
- [ ] Responsive on all screen sizes
- [ ] Keyboard navigation works
- [ ] Screen reader compatible
- [ ] Fast load times
- [ ] Error handling works
- [ ] File uploads/downloads work
- [ ] API endpoints respond correctly
- [ ] Environment variables configured
- [ ] Security measures in place
- [ ] Documentation is complete

---

## Known Limitations (PoC)

1. **Voice Recording**: Simulated (3-second delay)
2. **OCR Accuracy**: Depends on image quality
3. **Vehicle Database**: Mock data only
4. **No Authentication**: Open access
5. **No Data Persistence**: In-memory only
6. **Rate Limiting**: Not implemented
7. **File Storage**: Temporary only

---

## Support

For testing issues:
1. Check console for errors (F12)
2. Verify API key is valid
3. Ensure all dependencies installed
4. Review DEPLOYMENT.md for setup
5. Check FEATURES.md for usage details
