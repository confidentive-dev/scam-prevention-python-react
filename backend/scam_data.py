"""
scam_data.py — Contains scam prevention content and educational data.

This file serves as our "content database" for scam prevention information.
In a production app, this data might come from a real database or a CMS
(Content Management System). For now, we keep it simple with Python lists
and dictionaries.

WHY A SEPARATE FILE?
    Keeping data separate from logic is a best practice called
    "Separation of Concerns." It makes the code easier to maintain:
    - Want to add a new scam type? Edit this file.
    - Want to change how scams are displayed? Edit the API routes.
    - Neither change affects the other.
"""

# =============================================================================
# SCAM TYPES — Different categories of scams that target senior citizens
#
# Each scam is a dictionary (dict) with these keys:
#   - id:          Unique identifier (used in URLs and frontend routing)
#   - title:       Short, clear name for the scam type
#   - icon:        Emoji icon for visual identification (accessible and friendly)
#   - severity:    How dangerous/common this scam is (high, medium, low)
#   - summary:     Brief one-line description
#   - description: Detailed explanation of how the scam works
#   - warning_signs: List of red flags to watch for
#   - protection_tips: List of actionable steps to stay safe
#   - example:     A realistic scenario showing how the scam plays out
# =============================================================================

SCAM_TYPES = [
    {
        "id": "phone-scams",
        "title": "Phone Scams",
        "icon": "phone",
        "severity": "high",
        "summary": "Fraudulent calls pretending to be from government agencies or companies.",
        "description": (
            "Phone scams are one of the most common ways scammers target seniors. "
            "The caller may pretend to be from the IRS, Social Security Administration, "
            "Medicare, or a tech company like Microsoft. They create urgency by claiming "
            "your account is compromised, you owe money, or you've won a prize. "
            "They want you to share personal information or send money."
        ),
        "warning_signs": [
            "Caller says you owe money and must pay immediately",
            "They ask for payment via gift cards or wire transfers",
            "Caller ID shows a government agency name (this can be faked!)",
            "They threaten arrest, lawsuit, or deportation",
            "They pressure you to act NOW — 'this is your last chance'",
            "They ask for your Social Security number or bank details",
        ],
        "protection_tips": [
            "Hang up if you feel pressured — legitimate agencies don't rush you",
            "NEVER give personal information to someone who called YOU",
            "Government agencies will NEVER ask for gift card payments",
            "Write down the caller's claims and verify by calling the agency directly",
            "Add your number to the National Do Not Call Registry",
            "Tell a family member or friend about suspicious calls",
        ],
        "example": (
            "You receive a call from someone claiming to be from the IRS. "
            "They say you owe $3,000 in back taxes and a warrant will be issued "
            "for your arrest if you don't pay within 2 hours using gift cards. "
            "THE TRUTH: The IRS always contacts you by mail first and NEVER "
            "demands immediate payment by gift card."
        ),
    },
    {
        "id": "email-phishing",
        "title": "Email Phishing",
        "icon": "mail",
        "severity": "high",
        "summary": "Fake emails that trick you into revealing passwords or personal info.",
        "description": (
            "Phishing emails are designed to look like they come from a trusted source — "
            "your bank, Amazon, Netflix, or even a family member. They usually contain "
            "a link that takes you to a fake website that looks real. If you enter your "
            "password or credit card number on the fake site, the scammers steal it."
        ),
        "warning_signs": [
            "Email creates urgency: 'Your account will be closed!'",
            "The sender's email address looks slightly wrong (e.g., amaz0n.com)",
            "Links in the email go to unfamiliar websites",
            "Poor grammar or spelling mistakes",
            "They ask you to 'verify' your password or account number",
            "Unexpected attachments (these could contain viruses)",
        ],
        "protection_tips": [
            "NEVER click links in unexpected emails — go to the website directly",
            "Check the sender's email address carefully (not just the display name)",
            "When in doubt, call the company directly using their official number",
            "Keep your email spam filters turned on",
            "Don't open attachments from people you don't know",
            "Ask a trusted family member to review suspicious emails with you",
        ],
        "example": (
            "You receive an email that looks like it's from your bank: "
            "'Dear Customer, we detected unusual activity on your account. "
            "Click here to verify your identity.' The link goes to a fake website "
            "that looks exactly like your bank's site. "
            "THE TRUTH: Banks will never ask you to verify your password via email."
        ),
    },
    {
        "id": "tech-support",
        "title": "Tech Support Scams",
        "icon": "monitor",
        "severity": "high",
        "summary": "Fake tech support claiming your computer has a virus.",
        "description": (
            "In tech support scams, you might see a scary pop-up on your computer "
            "saying 'Your computer is infected! Call this number immediately!' Or "
            "someone may call you claiming to be from Microsoft or Apple. They'll "
            "ask to remotely control your computer and then 'find' problems that "
            "don't exist, charging you hundreds of dollars to 'fix' them."
        ),
        "warning_signs": [
            "Pop-up warnings with phone numbers to call",
            "Someone calls claiming your computer has a virus",
            "They ask to remotely access your computer",
            "They want payment for fixing problems you didn't know about",
            "They ask you to install software for 'remote support'",
            "They claim to be from Microsoft, Apple, or your internet provider",
        ],
        "protection_tips": [
            "Microsoft and Apple will NEVER call you about computer problems",
            "Close scary pop-ups by pressing Alt+F4 (Windows) or Cmd+Q (Mac)",
            "NEVER give remote access to someone who contacted you",
            "If your computer seems slow, ask a trusted friend or local repair shop",
            "Keep your computer's software up to date",
            "Install a reputable antivirus program",
        ],
        "example": (
            "A pop-up appears on your screen: 'WARNING! Your computer is infected "
            "with 5 viruses! Call 1-800-XXX-XXXX immediately or your data will be "
            "destroyed!' You call and they charge $299 to 'clean' your computer. "
            "THE TRUTH: Real antivirus software fixes problems automatically — "
            "it never asks you to call a phone number."
        ),
    },
    {
        "id": "romance-scams",
        "title": "Romance Scams",
        "icon": "heart",
        "severity": "medium",
        "summary": "Fake online relationships created to steal money.",
        "description": (
            "Scammers create fake profiles on dating sites, social media, or even "
            "dating apps. They build a relationship over weeks or months, expressing "
            "deep affection. Eventually, they ask for money — often for a medical "
            "emergency, travel to visit you, or a business opportunity. They always "
            "have an excuse for why they can't video chat or meet in person."
        ),
        "warning_signs": [
            "They fall in love very quickly (within days or weeks)",
            "They can never video chat or meet in person",
            "They claim to be in the military, working overseas, or on an oil rig",
            "They ask for money for emergencies, travel, or medical bills",
            "Their photos look like a model (reverse image search them!)",
            "They want to move the conversation off the dating site quickly",
        ],
        "protection_tips": [
            "NEVER send money to someone you haven't met in person",
            "Do a reverse image search on their profile photos (Google Images)",
            "Be wary if they can never video chat",
            "Talk to friends or family about the relationship",
            "Take your time — real love doesn't require rushing",
            "Research their story — are the details consistent?",
        ],
        "example": (
            "You meet someone on a dating site who says they're a military doctor "
            "stationed overseas. After weeks of loving messages, they say they need "
            "$2,000 for emergency plane tickets to visit you. After you send money, "
            "there's always another emergency. "
            "THE TRUTH: They're likely not who they claim to be."
        ),
    },
    {
        "id": "medicare-health",
        "title": "Medicare & Health Scams",
        "icon": "shield",
        "severity": "medium",
        "summary": "Fraudulent offers for fake Medicare benefits or health products.",
        "description": (
            "Scammers may call or visit your home offering free medical equipment, "
            "genetic testing kits, or 'special' Medicare benefits. They want your "
            "Medicare number, which they use to file false claims and steal from "
            "Medicare. You might even receive equipment you never asked for, and "
            "Medicare gets billed thousands of dollars."
        ),
        "warning_signs": [
            "Unsolicited calls about Medicare benefits or free equipment",
            "Someone asks for your Medicare number over the phone",
            "Offers for 'free' genetic testing or medical equipment",
            "Door-to-door salespeople offering health products",
            "Pressure to act during 'open enrollment' periods",
            "Claims that a new Medicare card requires your information",
        ],
        "protection_tips": [
            "NEVER give your Medicare number to unsolicited callers",
            "Medicare will never call you to sell you something",
            "Review your Medicare statements for services you didn't receive",
            "Only get medical equipment through your doctor",
            "Report suspected Medicare fraud: 1-800-HHS-TIPS",
            "Guard your Medicare card like a credit card",
        ],
        "example": (
            "Someone calls saying Medicare is issuing new cards and they need your "
            "Medicare number to send yours. They sound official and professional. "
            "THE TRUTH: Medicare already has your number — they would never call "
            "to ask for it. This is an attempt to steal your identity."
        ),
    },
    {
        "id": "grandparent-scam",
        "title": "Grandparent Scam",
        "icon": "users",
        "severity": "high",
        "summary": "Someone pretends to be your grandchild in trouble and needs money fast.",
        "description": (
            "The scammer calls pretending to be your grandchild (or a lawyer/police "
            "officer calling on their behalf). They claim your grandchild is in "
            "trouble — arrested, in an accident, or stranded in another country. "
            "They beg you to send money immediately and plead with you not to tell "
            "other family members because they're 'embarrassed.'"
        ),
        "warning_signs": [
            "Caller says 'Grandma/Grandpa, it's me!' and waits for you to guess",
            "They beg you not to tell their parents",
            "They need money urgently via wire transfer or gift cards",
            "The voice sounds slightly different ('I have a cold')",
            "A 'lawyer' or 'officer' gets on the phone to add pressure",
            "They call late at night to catch you off guard",
        ],
        "protection_tips": [
            "Ask a question only your real grandchild would know",
            "Hang up and call your grandchild's phone number directly",
            "Call another family member to verify the story",
            "NEVER wire money based on a phone call alone",
            "Establish a family code word for emergencies",
            "Don't let emotions override your judgment — take a breath",
        ],
        "example": (
            "You get a frantic call: 'Grandma, it's me, I was in a car accident "
            "and I got arrested. Please don't tell Mom and Dad! I need $3,000 for "
            "bail right away.' The 'lawyer' gets on the phone to give you wiring "
            "instructions. "
            "THE TRUTH: Your real grandchild is safe at home. Always verify!"
        ),
    },
]

# =============================================================================
# QUICK SAFETY TIPS — Short, memorable tips for the dashboard
# These are displayed as a rotating carousel or tip of the day
# =============================================================================

QUICK_TIPS = [
    {
        "id": 1,
        "tip": "If someone asks you to pay with gift cards, it's ALWAYS a scam.",
        "category": "payment",
    },
    {
        "id": 2,
        "tip": "Hang up and call back using the official number from the company's website.",
        "category": "phone",
    },
    {
        "id": 3,
        "tip": "Never share your Social Security number over the phone.",
        "category": "identity",
    },
    {
        "id": 4,
        "tip": "If an email asks you to click a link urgently, DON'T. Go to the website directly.",
        "category": "email",
    },
    {
        "id": 5,
        "tip": "Talk to a trusted family member before making any large financial decision.",
        "category": "general",
    },
    {
        "id": 6,
        "tip": "Real government agencies will NEVER threaten you with immediate arrest.",
        "category": "phone",
    },
    {
        "id": 7,
        "tip": "If it sounds too good to be true, it probably is.",
        "category": "general",
    },
    {
        "id": 8,
        "tip": "Keep your computer and phone software up to date for the latest security fixes.",
        "category": "tech",
    },
    {
        "id": 9,
        "tip": "Never let someone you don't know remotely access your computer.",
        "category": "tech",
    },
    {
        "id": 10,
        "tip": "Use strong, different passwords for each website. Consider a password manager.",
        "category": "identity",
    },
]

# =============================================================================
# EMERGENCY CONTACTS — Important numbers for reporting scams
# =============================================================================

EMERGENCY_CONTACTS = [
    {
        "name": "FTC (Federal Trade Commission)",
        "description": "Report scams and fraud",
        "phone": "1-877-382-4357",
        "website": "https://reportfraud.ftc.gov",
    },
    {
        "name": "FBI Internet Crime Complaint Center",
        "description": "Report online fraud and cyber crimes",
        "phone": None,
        "website": "https://www.ic3.gov",
    },
    {
        "name": "AARP Fraud Watch Network",
        "description": "Scam prevention resources for seniors",
        "phone": "1-877-908-3360",
        "website": "https://www.aarp.org/money/scams-fraud",
    },
    {
        "name": "National Elder Fraud Hotline",
        "description": "Support for seniors who have been scammed",
        "phone": "1-833-372-8311",
        "website": None,
    },
    {
        "name": "Social Security Administration",
        "description": "Report Social Security related scams",
        "phone": "1-800-772-1213",
        "website": "https://oig.ssa.gov/report",
    },
]
