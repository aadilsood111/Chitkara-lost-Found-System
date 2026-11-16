import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

def create_presentation():
    prs = Presentation()
    # Set 16:9 Widescreen
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6] # Blank slide layout

    # Brand Colors
    RED = RGBColor(196, 22, 28)        # #C4161C Chitkara Red
    DARK_RED = RGBColor(139, 0, 0)     # #8B0000
    SLATE_DARK = RGBColor(30, 41, 59)  # #1E293B
    SLATE_GRAY = RGBColor(100, 116, 139) # #64748B
    LIGHT_BG = RGBColor(248, 250, 252) # #F8FAFC
    WHITE = RGBColor(255, 255, 255)
    CARD_BG = RGBColor(255, 255, 255)
    BORDER_COLOR = RGBColor(226, 232, 240)
    GREEN = RGBColor(16, 185, 129)

    def add_header(slide, title_text, category_text="CHITKARA UNIVERSITY • RAJPURA CAMPUS"):
        # Top banner line
        top_bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(0.12))
        top_bar.fill.solid()
        top_bar.fill.fore_color.rgb = RED
        top_bar.line.color.rgb = RED

        # Category / Breadcrumb
        cat_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(8.0), Inches(0.3))
        tf_cat = cat_box.text_frame
        tf_cat.word_wrap = True
        p_cat = tf_cat.paragraphs[0]
        p_cat.text = category_text.upper()
        p_cat.font.size = Pt(10)
        p_cat.font.bold = True
        p_cat.font.color.rgb = RED

        # Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.7), Inches(10.0), Inches(0.7))
        tf_title = title_box.text_frame
        tf_title.word_wrap = True
        p_title = tf_title.paragraphs[0]
        p_title.text = title_text
        p_title.font.size = Pt(22)
        p_title.font.bold = True
        p_title.font.color.rgb = SLATE_DARK

        # Chitkara Icon at top right
        icon = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(12.0), Inches(0.4), Inches(0.6), Inches(0.6))
        icon.fill.solid()
        icon.fill.fore_color.rgb = RED
        icon.line.color.rgb = RED

    def add_footer(slide, current_slide, total_slides=7):
        footer_box = slide.shapes.add_textbox(Inches(0.8), Inches(7.0), Inches(11.7), Inches(0.3))
        tf = footer_box.text_frame
        p = tf.paragraphs[0]
        p.text = f"Course: 24CAI0303 Back End Engineering  |  Chitkara Lost & Found System  |  Slide {current_slide} of {total_slides}"
        p.font.size = Pt(9)
        p.font.color.rgb = SLATE_GRAY

    # =========================================================================
    # SLIDE 1: TITLE SLIDE
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    # Background full red gradient effect
    bg = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
    bg.fill.solid()
    bg.fill.fore_color.rgb = RED
    bg.line.color.rgb = RED

    # White inner card
    card = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.8), Inches(11.733), Inches(5.9))
    card.fill.solid()
    card.fill.fore_color.rgb = WHITE
    card.line.color.rgb = WHITE

    # Top Pill
    pill = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.3), Inches(1.3), Inches(3.6), Inches(0.35))
    pill.fill.solid()
    pill.fill.fore_color.rgb = RGBColor(254, 242, 242)
    pill.line.color.rgb = RGBColor(254, 202, 202)
    tf_pill = pill.text_frame
    p_pill = tf_pill.paragraphs[0]
    p_pill.text = "CHITKARA UNIVERSITY • PUNJAB CAMPUS"
    p_pill.alignment = PP_ALIGN.CENTER
    p_pill.font.size = Pt(9)
    p_pill.font.bold = True
    p_pill.font.color.rgb = RED

    # Main Project Title
    tbox = s1.shapes.add_textbox(Inches(1.3), Inches(1.8), Inches(10.5), Inches(1.2))
    tf = tbox.text_frame
    p = tf.paragraphs[0]
    p.text = "Lost & Found Campus Portal"
    p.font.size = Pt(36)
    p.font.bold = True
    p.font.color.rgb = SLATE_DARK

    p_sub = tf.add_paragraph()
    p_sub.text = "An Intelligent MERN Stack Belongings Recovery & Real-Time Resolution Platform"
    p_sub.font.size = Pt(16)
    p_sub.font.color.rgb = RED
    p_sub.font.bold = True

    # Course info
    cbox = s1.shapes.add_textbox(Inches(1.3), Inches(3.2), Inches(10.5), Inches(0.5))
    tf_c = cbox.text_frame
    pc = tf_c.paragraphs[0]
    pc.text = "Course: 24CAI0303 - Back End Engineering  |  Department: CUIET (Rajpura, NH-64, Punjab)"
    pc.font.size = Pt(12)
    pc.font.color.rgb = SLATE_GRAY

    # Team Members 3 Columns
    members = [
        ("Member 1 (Frontend & UI Lead)", "Aadil Sood", "Roll: 2410991201", "Chalkpad UI, Dashboard, Layouts & State"),
        ("Member 2 (Backend & DB Architect)", "Rohit Sharma", "Roll: 2410991202", "Express REST APIs, JWT Auth, Mongoose & Multer"),
        ("Member 3 (Engine & Socket.io Lead)", "Simran Kaur", "Roll: 2410991203", "3-Location Match Algorithm & Real-time Chat")
    ]
    for i, (m_role, m_name, m_roll, m_desc) in enumerate(members):
        col_left = Inches(1.3 + i * 3.65)
        mcard = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, col_left, Inches(3.8), Inches(3.45), Inches(2.2))
        mcard.fill.solid()
        mcard.fill.fore_color.rgb = RGBColor(248, 250, 252)
        mcard.line.color.rgb = BORDER_COLOR
        
        tf_m = mcard.text_frame
        tf_m.word_wrap = True
        
        p1 = tf_m.paragraphs[0]
        p1.text = m_role.upper()
        p1.font.size = Pt(9)
        p1.font.bold = True
        p1.font.color.rgb = RED
        
        p2 = tf_m.add_paragraph()
        p2.text = m_name
        p2.font.size = Pt(14)
        p2.font.bold = True
        p2.font.color.rgb = SLATE_DARK
        
        p3 = tf_m.add_paragraph()
        p3.text = m_roll
        p3.font.size = Pt(10)
        p3.font.color.rgb = SLATE_GRAY
        
        p4 = tf_m.add_paragraph()
        p4.text = m_desc
        p4.font.size = Pt(9)
        p4.font.color.rgb = SLATE_DARK

    s1.notes_slide.notes_text_frame.text = (
        "Good morning respected evaluators. Today our 3-member team presents our Back End Engineering capstone: "
        "The Lost & Found System for Chitkara University Rajpura campus. Built completely on the MERN stack with "
        "real-time Socket.io chat, Chalkpad-styled UI, and a multi-location matching algorithm."
    )

    # =========================================================================
    # SLIDE 2: PROBLEM STATEMENT & MOTIVATION
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    add_header(s2, "Problem Statement & Campus Motivation")
    add_footer(s2, 2)

    boxes = [
        ("The Sprawling Campus Scale", [
            "Over 15,000 students moving across massive academic and residential infrastructure daily.",
            "Key hotspots: Edison Block (CUIET Labs), Galileo, Turing, Curie Library, Square One Food Court, and Hostels (Tagore, Bose, Sarojini).",
            "High frequency of misplaced essentials: RFID student ID cards, AirPods, scientific calculators, notebooks, and water bottles."
        ]),
        ("Failure of Existing Unofficial Channels", [
            "WhatsApp & Telegram Groups: Information gets buried beneath hundreds of unrelated chats within minutes.",
            "Privacy & Security Risks: Students forced to post personal phone numbers publicly to claim belongings.",
            "Zero Ownership Verification: High risk of false claims or incorrect item handover without proof.",
            "No Custody Tracking: No central record if an item was left with security, departmental reception, or the finder."
        ]),
        ("The Engineering Solution", [
            "Centralized Official Portal: Authenticated with Chitkara Roll Numbers and matching official Chalkpad ERP visual design.",
            "Multi-Location Search: Allows students to specify 3 suspected campus places where they might have lost their belongings.",
            "Smart Cross-Matching Engine: Automatically flags matching found items and scores match accuracy (0-100%).",
            "Private Real-Time Chat: Facilitates secure ownership verification and safe handover on campus."
        ])
    ]

    for i, (title, points) in enumerate(boxes):
        top_y = Inches(1.5 + i * 1.75)
        b_card = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), top_y, Inches(11.733), Inches(1.55))
        b_card.fill.solid()
        b_card.fill.fore_color.rgb = WHITE
        b_card.line.color.rgb = BORDER_COLOR
        
        tf = b_card.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = f"{i+1}. {title}"
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = RED if i == 2 else SLATE_DARK
        
        for pt in points:
            p_pt = tf.add_paragraph()
            p_pt.text = f"•  {pt}"
            p_pt.font.size = Pt(10)
            p_pt.font.color.rgb = SLATE_DARK

    s2.notes_slide.notes_text_frame.text = (
        "Member 1 explains: On a university campus with over 15,000 students, items like ID cards and headphones "
        "get misplaced every single day. Unofficial WhatsApp groups create clutter, lack verification, and expose personal "
        "phone numbers. Our platform solves this with university-authenticated roll numbers and structured search."
    )

    # =========================================================================
    # SLIDE 3: SYSTEM ARCHITECTURE & TECH STACK
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    add_header(s3, "System Architecture & MERN Technology Stack")
    add_footer(s3, 3)

    stacks = [
        ("Frontend Client (React 18 + Vite)", [
            "Single Page Application (SPA) architecture.",
            "Tailwind CSS for responsive layout and Chalkpad branding.",
            "React Hooks: useState, useEffect, useRef, useContext.",
            "Context API: AuthContext (JWT session) & SocketContext.",
            "Lucide-React for clean academic UI iconography."
        ]),
        ("Backend Services (Node.js + Express)", [
            "Modular Express REST API server.",
            "JWT Authentication & bcrypt password hashing.",
            "Multer multipart pipeline for item photo uploads.",
            "CORS & structured JSON error middleware.",
            "Dual-mode database architecture (Atlas + persistent fallback)."
        ]),
        ("Database & Real-Time Engine", [
            "MongoDB & Mongoose Schemas: User, LostItem, FoundItem, Chat.",
            "Strict schema validations and relational ObjectId references.",
            "Socket.io bi-directional WebSocket engine.",
            "Real-time event handling: join_room, send_message, typing, resolve."
        ])
    ]

    for i, (title, points) in enumerate(stacks):
        col_x = Inches(0.8 + i * 4.0)
        c_shape = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, col_x, Inches(1.5), Inches(3.75), Inches(4.5))
        c_shape.fill.solid()
        c_shape.fill.fore_color.rgb = WHITE
        c_shape.line.color.rgb = BORDER_COLOR
        
        # Color bar header
        hbar = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, col_x, Inches(1.5), Inches(3.75), Inches(0.6))
        hbar.fill.solid()
        hbar.fill.fore_color.rgb = RED if i == 0 else SLATE_DARK if i == 1 else DARK_RED
        hbar.line.color.rgb = hbar.fill.fore_color.rgb
        
        tf_h = hbar.text_frame
        p_h = tf_h.paragraphs[0]
        p_h.text = title.split('(')[0].strip()
        p_h.font.size = Pt(11)
        p_h.font.bold = True
        p_h.font.color.rgb = WHITE
        p_h.alignment = PP_ALIGN.CENTER
        
        tf = c_shape.text_frame
        tf.word_wrap = True
        p_dummy = tf.paragraphs[0] # empty for top bar offset
        p_dummy.text = ""
        
        for pt in points:
            p_pt = tf.add_paragraph()
            p_pt.text = f"• {pt}"
            p_pt.font.size = Pt(10)
            p_pt.font.color.rgb = SLATE_DARK
            p_pt.space_before = Pt(8)

    # Bottom syllabus alignment badge
    syl = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(6.2), Inches(11.733), Inches(0.6))
    syl.fill.solid()
    syl.fill.fore_color.rgb = RGBColor(254, 242, 242)
    syl.line.color.rgb = RGBColor(254, 202, 202)
    tf_syl = syl.text_frame
    p_syl = tf_syl.paragraphs[0]
    p_syl.text = "Syllabus Compliance: Covers React Vite (Lectures 31-44), Tailwind UI (45-48), Node/Express REST (49-57), Multer (58), MongoDB Mongoose (59) & Socket.io (60)."
    p_syl.font.size = Pt(10)
    p_syl.font.bold = True
    p_syl.font.color.rgb = RED
    p_syl.alignment = PP_ALIGN.CENTER

    s3.notes_slide.notes_text_frame.text = (
        "Member 2 explains: Our system architecture strictly adheres to the course syllabus. We chose React 18 "
        "with Vite for sub-second hot reload and modular components. The backend uses Express REST routing with "
        "JWT tokens, Mongoose database models, and Socket.io WebSockets for the chat pipeline."
    )

    # =========================================================================
    # SLIDE 4: CORE USER WORKFLOW & MODULES
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    add_header(s4, "Core Functional Modules & Student Workflow")
    add_footer(s4, 4)

    modules = [
        ("1. Official Chalkpad Login", "Authentic Chitkara Red styling, Roll Number/Email authentication, CUIET Institute dropdown, and 1-Click quick evaluator demo profiles for easy examination."),
        ("2. Interactive Dashboard", "Clean greeting screen with 2 primary action cards: 'Have you lost something?' (red card) and 'Found something?' (green card), plus real-time campus statistics counters."),
        ("3. 3-Suspected-Locations Form", "When filing a lost report, the student enters up to 3 campus spots (e.g. Edison Block, Square One, Central Library) to dramatically improve recovery precision."),
        ("4. Safe Custody Found Form", "Finders register item details, category, color, and current custody status (With Finder, Edison Reception, Main Gate Security, or Library Helpdesk).")
    ]

    for i, (m_title, m_desc) in enumerate(modules):
        row = i // 2
        col = i % 2
        x = Inches(0.8 + col * 6.0)
        y = Inches(1.5 + row * 2.5)
        
        m_box = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(5.7), Inches(2.3))
        m_box.fill.solid()
        m_box.fill.fore_color.rgb = WHITE
        m_box.line.color.rgb = BORDER_COLOR
        
        # Header indicator
        ind = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x + Inches(0.25), y + Inches(0.25), Inches(5.2), Inches(0.45))
        ind.fill.solid()
        ind.fill.fore_color.rgb = RGBColor(254, 242, 242) if "Chalkpad" in m_title or "3-Suspected" in m_title else RGBColor(236, 253, 245)
        ind.line.color.rgb = ind.fill.fore_color.rgb
        
        tf_ind = ind.text_frame
        p_ind = tf_ind.paragraphs[0]
        p_ind.text = m_title
        p_ind.font.size = Pt(11)
        p_ind.font.bold = True
        p_ind.font.color.rgb = RED if "Chalkpad" in m_title or "3-Suspected" in m_title else GREEN
        
        tf_desc = m_box.text_frame
        tf_desc.word_wrap = True
        p_dum = tf_desc.paragraphs[0]
        p_dum.text = ""
        p_body = tf_desc.add_paragraph()
        p_body.text = m_desc
        p_body.font.size = Pt(10)
        p_body.font.color.rgb = SLATE_DARK
        p_body.space_before = Pt(30)

    s4.notes_slide.notes_text_frame.text = (
        "Member 1 explains: User experience was our highest priority. The login matches Chitkara's student portal. "
        "On the dashboard, students see two distinct choices. The 3-suspected-locations input empowers students to narrow "
        "down where they spent time, directly feeding our matching algorithm."
    )

    # =========================================================================
    # SLIDE 5: MATCHMAKING ENGINE & ALGORITHM
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    add_header(s5, "Multi-Location Matchmaking Engine & Algorithm")
    add_footer(s5, 5)

    # Left: Algorithm Breakdown Card
    left_card = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.5), Inches(6.5), Inches(5.2))
    left_card.fill.solid()
    left_card.fill.fore_color.rgb = WHITE
    left_card.line.color.rgb = BORDER_COLOR
    
    tf_l = left_card.text_frame
    tf_l.word_wrap = True
    
    p = tf_l.paragraphs[0]
    p.text = "Weighted Match Score Formula (0 to 100%)"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = RED
    
    weights = [
        ("Step 1: Category Match (Base 50%)", "Prerequisite gate. Only items sharing the exact category (e.g. Electronics, ID Cards) are compared, preventing irrelevant cross-matches."),
        ("Step 2: 3-Location Cross-Matching (+30%)", "Compares the found location against Suspected Location #1, #2, and #3. If a match or sub-token (e.g. 'Square One', 'Edison') matches, award 30 points."),
        ("Step 3: Primary Color Matching (+10%)", "Checks case-insensitive equality or containment between reported lost color and found color (e.g. 'White', 'Black')."),
        ("Step 4: Title & Keyword Overlap (+10%)", "Performs tokenization of brand and title keywords (e.g. 'AirPods', 'Casio', 'Calculator', 'RFID').")
    ]
    for w_title, w_desc in weights:
        p_wt = tf_l.add_paragraph()
        p_wt.text = f"• {w_title}"
        p_wt.font.size = Pt(10)
        p_wt.font.bold = True
        p_wt.font.color.rgb = SLATE_DARK
        p_wt.space_before = Pt(8)
        
        p_wd = tf_l.add_paragraph()
        p_wd.text = f"   {w_desc}"
        p_wd.font.size = Pt(9)
        p_wd.font.color.rgb = SLATE_GRAY

    # Right: Live Output Example Card
    right_card = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(7.5), Inches(1.5), Inches(5.0), Inches(5.2))
    right_card.fill.solid()
    right_card.fill.fore_color.rgb = RGBColor(248, 250, 252)
    right_card.line.color.rgb = BORDER_COLOR
    
    tf_r = right_card.text_frame
    tf_r.word_wrap = True
    
    pr = tf_r.paragraphs[0]
    pr.text = "Real-Time Ranking & Output Feed"
    pr.font.size = Pt(13)
    pr.font.bold = True
    pr.font.color.rgb = SLATE_DARK
    
    feed_items = [
        ("100% MATCH: Apple AirPods Pro", "Category: Electronics  |  Color: White\nFound: Square One Cafeteria (Matches Suspected #1)\nReason: Category (50) + Location (30) + Color (10) + Keywords (10)"),
        ("90% MATCH: Casio FX-991EX Calculator", "Category: Electronics  |  Color: Black\nFound: Galileo Block Room 302\nReason: Category (50) + Location (30) + Keywords (10)"),
        ("Instant 'Chat with Finder' Action", "Claimant immediately clicks 'Chat with Finder' to open a private verification room without exposing phone numbers.")
    ]
    for f_title, f_desc in feed_items:
        pf_t = tf_r.add_paragraph()
        pf_t.text = f"★ {f_title}"
        pf_t.font.size = Pt(10)
        pf_t.font.bold = True
        pf_t.font.color.rgb = RED if "100%" in f_title else GREEN if "Instant" in f_title else SLATE_DARK
        pf_t.space_before = Pt(12)
        
        pf_d = tf_r.add_paragraph()
        pf_d.text = f_desc
        pf_d.font.size = Pt(9)
        pf_d.font.color.rgb = SLATE_GRAY

    s5.notes_slide.notes_text_frame.text = (
        "Member 3 explains: Instead of basic SQL filtering, our matchmaking engine assigns a weighted score. "
        "A match requires exact category parity (50%), checks if the found location hits any of the 3 suspected places "
        "visited (+30%), plus color and keywords (+20%). Results are ranked dynamically from 100% downwards."
    )

    # =========================================================================
    # SLIDE 6: REAL-TIME CHAT & SECURITY VERIFICATION
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    add_header(s6, "Real-Time Chat & Safe Handover Lifecycle")
    add_footer(s6, 6)

    chat_features = [
        ("Socket.io Bi-Directional WebSockets", [
            "Persistent full-duplex communication channel between student devices.",
            "Dynamic isolated chat rooms created per item interaction (room_foundId_userId).",
            "Zero page refresh requirement: instant message delivery, live typing status, and resolution events.",
            "REST API fallback endpoint ensures message delivery even on unreliable campus Wi-Fi."
        ]),
        ("Security & Ownership Verification Tagging", [
            "Anti-fraud verification drawer: Reminds users of campus safety guidelines.",
            "Identification Proof Checkbox: Allows claimants to explicitly tag specific messages as proof (e.g. describing lock-screen wallpapers, serial numbers, scratches, or stickers).",
            "Protects finder from malicious claims before scheduling an in-person meeting."
        ]),
        ("Complete Handover & Resolution Cycle", [
            "'Mark as Successfully Returned' interactive button.",
            "Once confirmed, the system automatically transitions the LostItem status to 'resolved' and FoundItem status to 'returned'.",
            "Removes the item from active campus matching catalogs, completing the student support cycle."
        ])
    ]

    for i, (title, points) in enumerate(chat_features):
        top_y = Inches(1.5 + i * 1.75)
        c_box = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), top_y, Inches(11.733), Inches(1.55))
        c_box.fill.solid()
        c_box.fill.fore_color.rgb = WHITE
        c_box.line.color.rgb = BORDER_COLOR
        
        tf = c_box.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = f"{i+1}. {title}"
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = RED if i == 0 else SLATE_DARK
        
        for pt in points:
            p_pt = tf.add_paragraph()
            p_pt.text = f"•  {pt}"
            p_pt.font.size = Pt(10)
            p_pt.font.color.rgb = SLATE_DARK

    s6.notes_slide.notes_text_frame.text = (
        "Member 3 explains: Once a student discovers a match, they enter a private Socket.io chat room. "
        "To prevent fraud, students tag secret identifying details like phone wallpaper or stickers as 'Verification Proof'. "
        "When handed over, clicking 'Mark as Returned' updates both database records to resolved."
    )

    # =========================================================================
    # SLIDE 7: TEAM CONTRIBUTION & CONCLUSION
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    add_header(s7, "Team Contribution Matrix & Project Conclusion")
    add_footer(s7, 7)

    # 3 Member contribution columns
    team_breakdown = [
        ("Member 1 (Aadil Sood)", "Frontend UI & Client Lead", [
            "Chitkara Chalkpad ERP-styled login interface.",
            "Dashboard 2-box layout (Lost vs Found).",
            "Lost & Found controlled forms with 3 locations.",
            "Campus locations database & responsive styling.",
            "Project presentation & documentation lead."
        ]),
        ("Member 2 (Rohit Sharma)", "Backend & DB Architect", [
            "Node.js & Express RESTful API routing architecture.",
            "JWT Authentication & bcrypt password security.",
            "Mongoose Schemas: User, LostItem, FoundItem.",
            "Multer multipart file upload pipeline.",
            "Postman API testing & server deployment."
        ]),
        ("Member 3 (Simran Kaur)", "Engine & Live Chat Lead", [
            "Weighted 3-location matchmaking algorithm.",
            "Socket.io real-time WebSocket server & client.",
            "Ownership verification proof tagging system.",
            "Chat room lifecycle & item return resolution.",
            "Performance optimization & end-to-end testing."
        ])
    ]

    for i, (m_name, m_title, points) in enumerate(team_breakdown):
        col_x = Inches(0.8 + i * 4.0)
        c_shape = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, col_x, Inches(1.5), Inches(3.75), Inches(4.3))
        c_shape.fill.solid()
        c_shape.fill.fore_color.rgb = WHITE
        c_shape.line.color.rgb = BORDER_COLOR
        
        tf = c_shape.text_frame
        tf.word_wrap = True
        
        p1 = tf.paragraphs[0]
        p1.text = m_name
        p1.font.size = Pt(12)
        p1.font.bold = True
        p1.font.color.rgb = RED
        
        p2 = tf.add_paragraph()
        p2.text = m_title
        p2.font.size = Pt(10)
        p2.font.bold = True
        p2.font.color.rgb = SLATE_GRAY
        p2.space_after = Pt(8)
        
        for pt in points:
            p_pt = tf.add_paragraph()
            p_pt.text = f"✓ {pt}"
            p_pt.font.size = Pt(9.5)
            p_pt.font.color.rgb = SLATE_DARK
            p_pt.space_before = Pt(4)

    # Bottom conclusion bar
    c_bar = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(6.0), Inches(11.733), Inches(0.8))
    c_bar.fill.solid()
    c_bar.fill.fore_color.rgb = SLATE_DARK
    c_bar.line.color.rgb = SLATE_DARK
    tf_cb = c_bar.text_frame
    p_cb = tf_cb.paragraphs[0]
    p_cb.text = "Conclusion: Developed a production-ready, fully responsive MERN stack platform that solves an everyday campus issue while demonstrating complete mastery of course curriculum. Thank you!"
    p_cb.font.size = Pt(10)
    p_cb.font.bold = True
    p_cb.font.color.rgb = WHITE
    p_cb.alignment = PP_ALIGN.CENTER

    s7.notes_slide.notes_text_frame.text = (
        "All members conclude: This project gave each of us hands-on experience in full-stack web engineering, "
        "from database architecture and API design to frontend state and real-time WebSockets. "
        "We are now ready for your questions. Thank you!"
    )

    # Save to file
    scratch_pptx = r"C:\Users\Aadil Sood\.gemini\antigravity\scratch\chitkara-lost-and-found\Chitkara_Lost_And_Found_Presentation.pptx"
    downloads_pptx = r"C:\Users\Aadil Sood\Downloads\Chitkara_Lost_And_Found_Presentation.pptx"
    
    prs.save(scratch_pptx)
    prs.save(downloads_pptx)
    print(f"Presentation saved successfully to:\n1. {downloads_pptx}\n2. {scratch_pptx}")

if __name__ == "__main__":
    create_presentation()
