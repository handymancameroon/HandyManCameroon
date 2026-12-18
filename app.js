/**
 * Handy Man Buea — Core Application Logic
 * Version: 1.7.7 (Complete FR translations for homepage slides + why section + nav_contact)
 * Date: 18 December 2026
 *
 * SECURITY NOTES:
 * - Supabase credentials are loaded from config.js
 * - Never expose service role key
 * - Admin checks are client-side only for UI
 */

const CONFIG = (typeof window !== 'undefined' && window.HANDYMAN_CONFIG) ? window.HANDYMAN_CONFIG : {};
const SUPABASE_URL = CONFIG.SUPABASE_URL || '';
const SUPABASE_KEY = CONFIG.SUPABASE_ANON_KEY || '';

if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error('[HandyMan] CRITICAL: Missing Supabase configuration.');
}

var supabaseClient = null;
var currentUser = null;
var currentProfile = null;
var notificationPollingInterval = null;
var carouselInterval = null;

const FALLBACK_CATEGORIES = [
    {name: 'Plumbing', icon: '🔧', description: 'Leak repairs, installations, toilets, water heaters'},
    {name: 'Electrical', icon: '⚡', description: 'Wiring, sockets, lighting, electrical repairs'},
    {name: 'Carpentry', icon: '🪚', description: 'Woodwork, furniture, fittings'},
    {name: 'Cleaning', icon: '🧹', description: 'Domestic, office, deep cleaning'},
    {name: 'Painting', icon: '🎨', description: 'Interior and exterior painting'},
    {name: 'Masonry', icon: '🧱', description: 'Bricklaying, concrete work, construction'},
    {name: 'Builder', icon: '🏗️', description: 'Building and general construction'},
    {name: 'Welder', icon: '🔥', description: 'Welding and metal fabrication'},
    {name: 'Auto Mechanics', icon: '🚗', description: 'Car and motorcycle repairs'},
    {name: 'Phone/Laptop Repair', icon: '💻', description: 'Device repairs and troubleshooting'},
    {name: 'Hairdressing', icon: '💇', description: 'Hair styling, barbing, braiding'},
    {name: 'Catering', icon: '🍲', description: 'Event cooking and food services'},
    {name: 'Cook', icon: '👨‍🍳', description: 'Home and commercial cooking'},
    {name: 'Nanny', icon: '👶', description: 'Childcare and nanny services'},
    {name: 'House help', icon: '🏠', description: 'Domestic house help and cleaning support'},
    {name: 'General Labour', icon: '💪', description: 'General labour and odd jobs'},
    {name: 'Laundry services', icon: '👕', description: 'Washing, ironing and laundry'},
    {name: 'Transporter', icon: '🚚', description: 'Goods and people transport'},
    {name: 'Drivers', icon: '🚕', description: 'Private and commercial driving'},
    {name: 'Errands', icon: '🏃', description: 'Running errands and deliveries'},
    {name: 'Construction Engineer', icon: '🏗️', description: 'Construction planning and engineering'},
    {name: 'Teacher/Tutors', icon: '📚', description: 'Teaching and private tutoring'},
    {name: 'Lawyer', icon: '⚖️', description: 'Legal advice and representation'},
    {name: 'Family Doctors', icon: '🩺', description: 'General medical consultation'},
    {name: 'Stay at Home Nurse', icon: '💉', description: 'Home nursing and patient care'},
    {name: 'Security Guard', icon: '🛡️', description: 'Security and guarding services'},
    {name: 'Gardener', icon: '🌿', description: 'Gardening and outdoor maintenance'},
    {name: 'General Electronics Repairs', icon: '🔌', description: 'Electronics and appliance repairs'},
    {name: 'Solar Installations', icon: '☀️', description: 'Solar panels and solar systems'},
    {name: 'Fashion Designer', icon: '👗', description: 'Fashion design and tailoring'},
    {name: 'Web Designer', icon: '🖥️', description: 'Website and graphic design'},
    {name: 'Tiler', icon: '⬜', description: 'Floor and wall tiling'},
    {name: 'Staff Man', icon: '👷', description: 'Site staff and general site help'},
    {name: 'Blocks Supplies', icon: '🧱', description: 'Building blocks and materials supply'},
    {name: 'Others', icon: '✨', description: 'Other services not listed above'}
];

// ============================================================================
// FULL TRANSLATIONS (EN + FR) — COMPLETE
// ============================================================================
const I18N = {
    en: {
        nav_home: "Home",
        nav_workers: "Find Workers",
        nav_jobs: "Find Jobs",
        nav_contact: "Contact Us",
        nav_join: "Join as Worker",
        nav_post: "Post a Job",
        nav_login: "Login",
        nav_logout: "Logout",
        nav_profile: "My Profile",
        search: "Search",
        loading: "Loading...",
        view_profile: "View Profile",
        reviews: "reviews",
        no_workers: "No workers found. Try a different search.",
        workers_title: "Find Workers in Cameroon",
        search_placeholder: "Search by name, skill or town...",
        all_categories: "All Categories",
        all_towns: "All Towns",
        error: "An error occurred. Please try again.",
        select_town: "Select town",
        select_skill: "Select your main skill / category",
        other: "Other (specify below)",
        other_simple: "Other",
        hero_title: "Find Trusted Local Help in Cameroon",
        hero_sub: "Connect with skilled plumbers, electricians, cleaners, and more — anywhere in Cameroon.",
        hero_find: "Find a Worker",
        hero_post: "Post a Job",
        slide2_title: "Skilled Construction Workers",
        slide2_sub: "Find masons, carpenters, and builders for your projects in Buea, Douala, Yaoundé and beyond.",
        slide2_btn: "Find Builders",
        slide3_title: "Professional Cleaning Services",
        slide3_sub: "Get your home or office sparkling clean with verified local cleaners.",
        slide3_btn: "Find Cleaners",
        slide4_title: "Expert Electrical Repairs",
        slide4_sub: "Safe and reliable electrical work for your property anywhere in Cameroon.",
        slide4_btn: "Find Electricians",
        popular_services: "Popular Services",
        services_intro: "Browse plumbing, electrical, carpentry, cleaning, painting, masonry, auto mechanics, phone repair, hairdressing, catering, nanny, house help, laundry, transporter, teachers, lawyers, nurses, security guards, gardeners and more across Cameroon.",
        featured_workers: "Featured Workers in Cameroon",
        how_title: "How It Works",
        how_search: "Search",
        how_search_p: "Find the right worker in your town",
        how_contact: "Contact",
        how_contact_p: "Call or WhatsApp them directly",
        how_done: "Get It Done",
        how_done_p: "Rate and review after service",
        cities_title: "Cities we serve in Cameroon",
        cities_text: "Handy Man helps you find local skilled workers in Buea, Limbe, Douala, Yaoundé, Bamenda, Bafoussam, Kribi, Kumba, Garoua, Maroua, Ngaoundéré, Bertoua, Ebolowa, Dschang, Nkongsamba, Edéa, Mutengene, Tiko and other towns across Cameroon. Looking for a plumber, electrician, carpenter or cleaner near you? Start on our Find Workers page or post a job for free.",
        footer_tagline: "Handy Man Cameroon — Find trusted local help: plumbers, electricians, cleaners, carpenters and more.",
        footer_copy: "© 2026 Handy Man. Connecting people with skilled workers across Cameroon. | Available in English and French.",
        jobs_title: "Find Jobs in Cameroon",
        jobs_placeholder: "Search for a job or town...",
        no_jobs: "No jobs found.",
        join_title: "Join as a Service Provider",
        join_sub: "Create your worker profile to receive jobs anywhere in Cameroon.",
        town_label: "Town where you work *",
        category_label: "Service Category *",
        description_label: "Description of Services *",
        experience_label: "Years of Experience",
        phone_label: "Phone for Calls",
        whatsapp_label: "WhatsApp Number",
        create_profile: "Create Profile",
        desc_placeholder: "Describe what you do, your skills, and experience...",
        login_title: "Login / Register",
        login_tab: "Login",
        register_tab: "Register",
        email_label: "Email",
        password_label: "Password",
        confirm_password_label: "Confirm Password *",
        password_mismatch: "Passwords do not match. Please type the same password twice.",
        fullname_label: "Full Name",
        phone_reg_label: "Phone Number",
        login_btn: "Login",
        register_btn: "Create Account",
        already_account: "Already have an account? Login",
        no_account: "Don't have an account? Register",
        client_type: "I need a worker (Client)",
        worker_type: "I want to offer services (Worker)",
        post_title: "Post a Job",
        post_sub: "Describe what you need and workers will contact you.",
        job_title_label: "Job Title *",
        job_category_label: "Category needed *",
        job_description_label: "Job Description *",
        job_location_label: "Location (Town + Quarter) *",
        job_budget_label: "Budget (or Negotiable)",
        post_job_btn: "Post Job",
        job_title_placeholder: "e.g. Fix leaking toilet",
        job_desc_placeholder: "Describe the problem in detail...",
        job_location_placeholder: "e.g. Molyko, Buea",
        job_budget_placeholder: "e.g. 5000 FCFA or Negotiable",
        my_dashboard: "My Profile",
        my_photo: "My profile photo",
        my_jobs: "My posted jobs",
        open_jobs_category: "Open jobs in my category",
        my_worker_profile: "My worker profile",
        my_disputes: "My disputes / reports",
        upload_change_photo: "Upload / Change photo",
        select_photo_first: "Please select a photo first",
        upload_failed: "Upload failed. Please try again.",
        photo_updated: "Photo updated successfully!",
        no_jobs_yet: "You have not posted any jobs yet.",
        post_first_job: "Post your first job",
        close_job: "Close job",
        no_worker_profile: "You do not have a worker profile yet.",
        create_worker_profile: "Create worker profile",
        view_job: "View job",
        contact_us: "Contact Us",
        send_message: "Send Message",
        edit_profile: "Edit My Profile",
        save_profile: "Save Profile Changes",
        profile_saved: "Profile saved successfully!",
        leave_rating_worker: "Leave a Rating for this Worker",
        leave_rating_client: "Rate this Client",
        your_rating: "Your Rating",
        your_review_comment: "Your Review / Comment (optional)",
        your_comment: "Your Comment (optional)",
        submit_rating: "Submit Rating & Comment",
        no_reviews_yet: "No reviews yet. Be the first to rate this worker!",
        no_client_ratings: "No ratings for this client yet.",
        login_to_rate: "Please login or register to leave a rating and comment.",
        login_to_rate_client: "Please login to rate this client.",
        registered_only_reviews: "Only registered users can leave reviews. Your photo and name will appear with your review.",
        no_comment: "No comment",
        rating_5: "5 Stars - Excellent",
        rating_4: "4 Stars - Very Good",
        rating_3: "3 Stars - Good",
        rating_2: "2 Stars - Fair",
        rating_1: "1 Star - Poor",
        rating_submitted: "Thank you! Your rating has been submitted.",
        rating_error: "Could not submit rating. Please try again.",
        tell_experience: "Tell others about your experience with this worker...",
        how_was_client: "How was working with this client?",
        about: "About",
        contact: "Contact",
        experience: "Experience",
        availability: "Availability",
        years: "years",
        no_description: "No description yet.",
        verified: "Verified",
        new_badge: "New",
        report_worker: "Report this worker",
        portfolio: "Portfolio",
        photo: "photo",
        photos: "photos",
        reviews_title: "Reviews",
        call_now: "Call Now",
        whatsapp: "WhatsApp",
        loading_profile: "Loading profile...",
        worker_not_found: "Worker not found.",
        cannot_connect: "Cannot connect to database.",
        profile_unavailable: "This worker profile is no longer available.",
        error_loading_profile: "Error loading profile. Please try again.",
        job_description: "Job Description",
        client_information: "Client Information",
        ratings_for_client: "Ratings for this Client",
        report_job: "Report this job",
        reference_photos: "Reference Photos",
        contact_the_client: "Contact the client:",
        no_phone_provided: "No phone number provided.",
        this_job_is_closed: "This job is closed.",
        status_open: "OPEN — Workers Can Apply",
        status_closed: "CLOSED — No Longer Accepting Applications",
        your_job_notice: "This is your job. Close it from your Dashboard when done.",
        job_closed_notice: "This job is closed. Post a new job if you need more help.",
        loading_job: "Loading job...",
        job_not_found: "Job not found.",
        error_loading_job: "Error loading job. Please try again.",
        posted: "Posted",
        budget: "Budget",
        not_specified: "Not specified",
        anonymous: "Anonymous",
        // Homepage urgency slides
        slide_gen_hook: "Help is closer than you think",
        slide_gen_promise: "⚡ We’ve got you covered — get help in about 1 minute",
        slide_car_hook: "Roadside emergency?",
        slide_car_title: "Is your car broken in the middle of nowhere?",
        slide_car_p: "Don’t panic. Local auto mechanics on Handy Man can help you get moving again — fast.",
        slide_car_promise: "⚡ We’ve got mechanics nearby — help in about 1 minute",
        slide_car_btn: "Find a Mechanic",
        slide_elec_hook: "Power problem?",
        slide_elec_title: "Stuck in darkness and need an electrician now?",
        slide_elec_p: "Faulty wiring, no light, dangerous sparks — find a trusted electrician in your town right away.",
        slide_elec_promise: "⚡ Electricians ready — connect in about 1 minute",
        slide_elec_btn: "Find an Electrician",
        slide_tutor_hook: "For your children’s future",
        slide_tutor_title: "Do you need a home tutor for your kids?",
        slide_tutor_p: "Math, English, exam prep — connect with teachers and tutors near you across Cameroon.",
        slide_tutor_promise: "⚡ Tutors available — start in about 1 minute",
        slide_tutor_btn: "Find a Tutor",
        slide_job_hook: "Looking for work?",
        slide_job_title: "Do you urgently need a job?",
        slide_job_p: "Browse open jobs from real clients — plumbing, cleaning, driving, building and more — then contact them directly.",
        slide_job_promise: "⚡ New jobs posted daily — check in about 1 minute",
        slide_job_btn: "Find Jobs Now",
        slide_plumb_hook: "Water everywhere?",
        slide_plumb_title: "Leaking pipe or blocked toilet?",
        slide_plumb_p: "Stop the damage. Reach a plumber in your area and get the fix started without the stress.",
        slide_plumb_promise: "⚡ Plumbers on hand — help in about 1 minute",
        slide_plumb_btn: "Find a Plumber",
        slide_clean_hook: "Home or office a mess?",
        slide_clean_title: "Need your place cleaned — today?",
        slide_clean_p: "From deep cleaning to regular house help, find reliable cleaners near you.",
        slide_clean_promise: "⚡ Cleaners ready — book in about 1 minute",
        slide_clean_btn: "Find Cleaners",
        slide_build_hook: "Building or renovating?",
        slide_build_title: "Need a mason, carpenter or builder?",
        slide_build_p: "From small repairs to full projects — skilled construction workers in Buea, Douala, Yaoundé and beyond.",
        slide_build_promise: "⚡ Builders nearby — connect in about 1 minute",
        slide_build_btn: "Find Builders",
        slide_post_this: "Post this Job",
        // Why Our Services Are Special
        why_title: "Why Our Services Are Special",
        why_intro: "Handy Man Cameroon is built for real life in Cameroon — trust, safety and speed when you need help at home, on the road, or at work.",
        why_1_title: "We check & verify workers",
        why_1_text: "Every profile goes through our process so you connect with real people — not random strangers online.",
        why_2_title: "Rate workers after the job",
        why_2_text: "Clients can leave honest ratings and comments so the best workers rise to the top for everyone.",
        why_3_title: "Report bad behaviour anytime",
        why_3_text: "If something goes wrong, clients can report a worker in one click — we take safety seriously.",
        why_4_title: "Workers can report clients too",
        why_4_text: "Fairness both ways: skilled workers are also protected if a client is dishonest or abusive.",
        why_5_title: "Dedicated dispute team",
        why_5_text: "Our dispute department reviews cases and steps in so problems don’t stay stuck between two people alone.",
        why_6_title: "Technicians in your locality & quarter",
        why_6_text: "Help is local — find plumbers, electricians and other pros in your town, neighbourhood and nearby quarters.",
        cat_Plumbing: "Plumbing",
        cat_Electrical: "Electrical",
        cat_Carpentry: "Carpentry",
        cat_Cleaning: "Cleaning",
        cat_Painting: "Painting",
        cat_Masonry: "Masonry",
        cat_Builder: "Builder",
        cat_Welder: "Welder",
        cat_Auto_Mechanics: "Auto Mechanics",
        cat_Phone_Laptop_Repair: "Phone/Laptop Repair",
        cat_Hairdressing: "Hairdressing",
        cat_Catering: "Catering",
        cat_Cook: "Cook",
        cat_Nanny: "Nanny",
        cat_House_help: "House help",
        cat_General_Labour: "General Labour",
        cat_Laundry_services: "Laundry services",
        cat_Transporter: "Transporter",
        cat_Drivers: "Drivers",
        cat_Errands: "Errands",
        cat_Construction_Engineer: "Construction Engineer",
        cat_Teacher_Tutors: "Teacher/Tutors",
        cat_Lawyer: "Lawyer",
        cat_Family_Doctors: "Family Doctors",
        cat_Stay_at_Home_Nurse: "Stay at Home Nurse",
        cat_Security_Guard: "Security Guard",
        cat_Gardener: "Gardener",
        cat_General_Electronics_Repairs: "General Electronics Repairs",
        cat_Solar_Installations: "Solar Installations",
        cat_Fashion_Designer: "Fashion Designer",
        cat_Web_Designer: "Web Designer",
        cat_Tiler: "Tiler",
        cat_Staff_Man: "Staff Man",
        cat_Blocks_Supplies: "Blocks Supplies",
        nav_faq: "FAQ",
        report_title: "🚩 Report an Issue",
        report_sub: "Help us keep Handy Man safe and trustworthy across Cameroon.",
        report_reason_label: "Reason *",
        report_select_reason: "Select a reason",
        report_reason_fake: "Fake profile or identity",
        report_reason_behavior: "Inappropriate behavior",
        report_reason_scam: "Scam or fraud",
        report_reason_job: "Job not as described",
        report_reason_payment: "Payment issue",
        report_reason_other: "Other",
        report_details_label: "Details *",
        report_details_placeholder: "Please describe the issue in detail...",
        report_submit: "Submit Report",
        report_target_worker: "Reporting a worker profile",
        report_target_job: "Reporting a job posting",
        report_success: "Report submitted successfully. Our team will review it shortly.",
        report_error: "Error submitting report: ",
        enter_town_placeholder: "Enter your town",
        custom_skill_placeholder: "Enter your skill or category (max 5 words)",
        max_five_words: "Maximum 5 words. Extra words are removed automatically.",
        profile_photo_optional: "Profile Photo (optional)",
        photo_hint_camera: "Choose from gallery or take a photo with your camera.",
        portfolio_photos_optional: "Portfolio Photos (up to 2, optional)",
        creating_profile: "Creating profile...",
        please_login_first: "Please login first.",
        fill_required_fields: "Please fill all required fields.",
        profile_created_success: "Profile created successfully! Redirecting...",
        something_went_wrong: "Something went wrong. Please try again.",
        faq_title: "Frequently Asked Questions",
        faq_intro: "Everything you need to know about finding trusted local help or offering your services on Handy Man Cameroon.",
        faq_q1: "What is Handy Man Cameroon?",
        faq_a1: "Handy Man Cameroon is a free online marketplace that connects people who need services (clients) with skilled local workers such as plumbers, electricians, cleaners, carpenters, nannies, painters, masons and many more across Cameroon.",
        faq_q2: "Is Handy Man Cameroon free to use?",
        faq_a2: "Yes. Browsing workers, posting jobs, creating a worker profile and contacting workers is completely free. There are no hidden fees on the platform.",
        faq_q3: "Which towns and cities does Handy Man Cameroon cover?",
        faq_a3: "We support workers and jobs in Buea, Limbe, Douala, Yaoundé, Bamenda, Bafoussam, Kribi, Kumba, Garoua, Maroua, Ngaoundéré, Bertoua, Ebolowa, Dschang, Nkongsamba, Edéa, Mutengene, Tiko and many other towns across Cameroon. You can also enter a custom town.",
        faq_q4: "How do I find a worker?",
        faq_a4_part1: "Go to the",
        faq_a4_part2: "page. You can filter by category or town, or type a skill or name in the search box. Click any worker card to see their full profile, portfolio photos, ratings and contact buttons (WhatsApp or Call).",
        faq_q5: "How do I post a job?",
        faq_a5_part1: "Create a free account on the",
        faq_a5_part2: "page, then go to",
        faq_a5_part3: "Fill in the job title, category, description, town and optional budget. Workers in that category will be notified automatically.",
        faq_q6: "How do I join as a worker / service provider?",
        faq_a6_part1: "Register a free account and choose “Offering services (Worker)”, or log in and visit",
        faq_a6_part2: "Add your town, main skill/category, description of services, years of experience and optional profile + portfolio photos. Your profile will appear on the Find Workers page so clients can contact you.",
        faq_q7: "How do payments work?",
        faq_a7: "Handy Man Cameroon does not process or hold any payments. Clients and workers agree on the price and payment method directly (cash, MTN Mobile Money, Orange Money, etc.). Always discuss and agree on the price clearly before the work starts.",
        faq_q8: "Is it safe to contact workers or clients?",
        faq_a8: "We strongly recommend checking ratings and reviews before hiring or accepting work. Meet in public places when possible, verify identity, and never send money in advance to someone you have not met. Use the Report button on any profile or job if you experience a problem.",
        faq_q9: "Can I use the site in French?",
        faq_a9: "Yes. Handy Man Cameroon supports both English and French. Many pages detect your browser language or provide a language switcher.",
        faq_q10: "How do I report a problem, scam or fake profile?",
        faq_a10_part1: "On every worker profile and job page you will find a “Report” button. You can also send us a message through the",
        faq_a10_part2: "page. Our team reviews every report as quickly as possible.",
        faq_q11: "Do I need an account to browse workers or jobs?",
        faq_a11: "No. Anyone can browse workers and open jobs without creating an account. You only need a free account to post a job, create a worker profile, leave ratings or access your dashboard.",
        faq_cta_title: "Still have questions?",
        faq_cta_text: "We are happy to help. Reach out anytime.",
        welcome_back: "Welcome Back",
        show_password: "Show",
        hide_password: "Hide",
        phone_hint: "Used for calls and WhatsApp contact.",
        confirm_password_hint: "Enter the same password again to confirm.",
        i_am_a: "I am a: *",
        town_job_label: "Town where the job is *",
        category_hire_label: "What type of worker / service do you need to hire? *",
        category_skill_label: "Your main skill / service category *",
        select_service_type: "Select the type of service you need",
        choose_gallery_or_camera: "📷 Choose from gallery or take a photo",
        jpeg_png_hint: "JPEG or PNG. On phones you can choose Gallery or Camera.",
        photos_past_work: "📸 Photos of your past work",
        select_up_to_2: "Select up to 2 images.",
        area_quarter_optional: "Area / Quarter (optional)",
        reference_photos_optional: "Reference Photos (optional, max 2)",
        photos_work_needed: "📷 Photos of the work needed",
        not_required_max_2: "Not required. Max 2 images.",
        max_two_photos: "Maximum 2 photos. Only the first 2 will be used.",
        cannot_connect_refresh: "Cannot connect. Please refresh.",
        login_success: "Login successful! Redirecting...",
        password_min_6: "Password must be at least 6 characters.",
        creating_account: "Creating account...",
        check_email_confirm: "Account created. Please check your email to confirm, then login.",
        uploading_photo: "Uploading profile photo...",
        uploading_portfolio: "Uploading portfolio...",
        uploading_reference: "Uploading reference photos...",
        account_profile_error: "Account created but profile error: ",
        account_worker_error: "Account created but worker profile error: ",
        account_job_error: "Account created but job post error: ",
        account_created_success: "Account created successfully! Redirecting...",
        admin_title: "⚙️ Administrator",
        admin_access_text: "You have admin access. Open the full control panel:",
        open_admin_panel: "Open Admin Panel",
        profile_text_note: "This text is shown on your public profile. Language switch changes UI labels; your free-text stays as you wrote it.",
        available: "Available",
        busy: "Busy",
        location_town_label: "Location / Town",
        fullname_required: "Full name is required",
        open_status: "Open",
        closed_status: "Closed",
        confirm_close_job: "Are you sure you want to close this job?",
        job_closed_success: "Job closed successfully!",
        location_label: "Location",
        phone_label_short: "Phone",
        not_set: "Not set",
        rating_label: "Rating",
        status_label: "Status",
        update_portfolio: "Update Portfolio Photos (max 2)",
        upload_portfolio: "Upload Portfolio Photos",
        portfolio_updated: "Portfolio updated!",
        no_category_set: "No category set on your profile.",
        no_open_jobs_category: "No open jobs in your category right now.",
        negotiable: "Negotiable",
        client_label: "Client",
        no_disputes: "You have no disputes or reports.",
        report_title_short: "Report",
        registered_only_short: "Only registered users can leave ratings and comments.",
        register_login: "Register / Login",
        register_login_free: "Register / Login free",
        contact_locked_title: "Contact details are only available to registered users.",
        contact_locked_worker: "Create a free account to call or WhatsApp this worker and to leave ratings.",
        gate_worker_title: "Full profile is for registered users",
        gate_worker_text: "You can see this worker’s name, category, location and summary. To view contact details (phone / WhatsApp) and to rate or comment, please register or log in — it’s free.",
        back_to_workers: "Back to workers",
        select_valid_rating: "Please select a valid rating.",
        registered_only_clients: "Only registered users can rate clients.",
        contact_locked_job: "Create a free account to call or WhatsApp the client who posted this job.",
        gate_job_title: "Client contact is for registered users",
        gate_job_text: "You can see this job’s title, category, location, budget and description. To view the client’s phone / WhatsApp and contact them, please register or log in — it’s free.",
        back_to_jobs: "Back to jobs",
        client_id_missing: "Client ID missing.",
        reviewer: "Reviewer",
        cat_Others: "Others"
    },
    fr: {
        nav_home: "Accueil",
        nav_workers: "Ouvriers",
        nav_jobs: "Emplois",
        nav_contact: "Contact",
        nav_join: "Devenir ouvrier",
        nav_post: "Publier",
        nav_login: "Connexion",
        nav_logout: "Déconnexion",
        nav_profile: "Mon Profil",
        search: "Rechercher",
        loading: "Chargement...",
        view_profile: "Voir le profil",
        reviews: "avis",
        no_workers: "Aucun ouvrier trouvé. Essayez une autre recherche.",
        workers_title: "Trouver des ouvriers au Cameroun",
        search_placeholder: "Rechercher par nom, compétence ou ville...",
        all_categories: "Toutes les catégories",
        all_towns: "Toutes les villes",
        error: "Une erreur s'est produite. Veuillez réessayer.",
        select_town: "Sélectionnez la ville",
        select_skill: "Sélectionnez votre compétence principale / catégorie",
        other: "Autre (précisez ci-dessous)",
        other_simple: "Autre",
        hero_title: "Trouvez de l'aide locale de confiance au Cameroun",
        hero_sub: "Connectez-vous avec des plombiers, électriciens, agents de nettoyage et plus — partout au Cameroun.",
        hero_find: "Trouver un ouvrier",
        hero_post: "Publier un emploi",
        slide2_title: "Ouvriers du bâtiment qualifiés",
        slide2_sub: "Trouvez des maçons, menuisiers et constructeurs pour vos projets à Buea, Douala, Yaoundé et au-delà.",
        slide2_btn: "Trouver des constructeurs",
        slide3_title: "Services de nettoyage professionnels",
        slide3_sub: "Faites briller votre maison ou bureau avec des agents de nettoyage locaux vérifiés.",
        slide3_btn: "Trouver des agents de nettoyage",
        slide4_title: "Réparations électriques expertes",
        slide4_sub: "Travaux électriques sûrs et fiables pour votre propriété partout au Cameroun.",
        slide4_btn: "Trouver des électriciens",
        popular_services: "Services populaires",
        services_intro: "Parcourez plomberie, électricité, menuiserie, nettoyage, peinture, maçonnerie, mécanique auto, réparation téléphone, coiffure, restauration, nounou, aide ménagère, blanchisserie, transporteur, enseignants, avocats, infirmiers, agents de sécurité, jardiniers et plus à travers le Cameroun.",
        featured_workers: "Ouvriers en vedette au Cameroun",
        how_title: "Comment ça marche",
        how_search: "Rechercher",
        how_search_p: "Trouvez le bon ouvrier dans votre ville",
        how_contact: "Contacter",
        how_contact_p: "Appelez-les ou contactez-les via WhatsApp directement",
        how_done: "C'est fait",
        how_done_p: "Notez et commentez après le service",
        cities_title: "Villes que nous desservons au Cameroun",
        cities_text: "Handy Man vous aide à trouver des ouvriers qualifiés locaux à Buea, Limbe, Douala, Yaoundé, Bamenda, Bafoussam, Kribi, Kumba, Garoua, Maroua, Ngaoundéré, Bertoua, Ebolowa, Dschang, Nkongsamba, Edéa, Mutengene, Tiko et d'autres villes à travers le Cameroun. Vous cherchez un plombier, un électricien, un menuisier ou un agent de nettoyage près de chez vous ? Commencez sur notre page Trouver des ouvriers ou publiez un emploi gratuitement.",
        footer_tagline: "Handy Man Cameroun — Trouvez de l'aide locale de confiance : plombiers, électriciens, agents de nettoyage, menuisiers et plus.",
        footer_copy: "© 2026 Handy Man. Connecter les gens avec des ouvriers qualifiés à travers le Cameroun. | Disponible en anglais et en français.",
        jobs_title: "Trouver des emplois au Cameroun",
        jobs_placeholder: "Rechercher un emploi ou une ville...",
        no_jobs: "Aucun emploi trouvé.",
        join_title: "Devenir prestataire de services",
        join_sub: "Créez votre profil d'ouvrier pour recevoir des emplois partout au Cameroun.",
        town_label: "Ville où vous travaillez *",
        category_label: "Catégorie de service *",
        description_label: "Description des services *",
        experience_label: "Années d'expérience",
        phone_label: "Téléphone pour les appels",
        whatsapp_label: "Numéro WhatsApp",
        create_profile: "Créer le profil",
        desc_placeholder: "Décrivez ce que vous faites, vos compétences et votre expérience...",
        login_title: "Connexion / Inscription",
        login_tab: "Connexion",
        register_tab: "Inscription",
        email_label: "Email",
        password_label: "Mot de passe",
        confirm_password_label: "Confirmer le mot de passe *",
        password_mismatch: "Les mots de passe ne correspondent pas. Veuillez taper le même mot de passe deux fois.",
        fullname_label: "Nom complet",
        phone_reg_label: "Numéro de téléphone",
        login_btn: "Connexion",
        register_btn: "Créer un compte",
        already_account: "Vous avez déjà un compte ? Connexion",
        no_account: "Vous n'avez pas de compte ? Inscrivez-vous",
        client_type: "J'ai besoin d'un ouvrier (Client)",
        worker_type: "Je veux offrir des services (Ouvrier)",
        post_title: "Publier un emploi",
        post_sub: "Décrivez ce dont vous avez besoin et les ouvriers vous contacteront.",
        job_title_label: "Titre de l'emploi *",
        job_category_label: "Catégorie nécessaire *",
        job_description_label: "Description de l'emploi *",
        job_location_label: "Lieu (Ville + Quartier) *",
        job_budget_label: "Budget (ou Négociable)",
        post_job_btn: "Publier l'emploi",
        job_title_placeholder: "ex. Réparer une toilette qui fuit",
        job_desc_placeholder: "Décrivez le problème en détail...",
        job_location_placeholder: "ex. Molyko, Buea",
        job_budget_placeholder: "ex. 5000 FCFA ou Négociable",
        my_dashboard: "Mon Profil",
        my_photo: "Ma photo de profil",
        my_jobs: "Mes emplois publiés",
        open_jobs_category: "Emplois ouverts dans ma catégorie",
        my_worker_profile: "Mon profil d'ouvrier",
        my_disputes: "Mes litiges / signalements",
        upload_change_photo: "Télécharger / Changer la photo",
        select_photo_first: "Veuillez d'abord sélectionner une photo",
        upload_failed: "Échec du téléchargement. Veuillez réessayer.",
        photo_updated: "Photo mise à jour avec succès !",
        no_jobs_yet: "Vous n'avez encore publié aucun emploi.",
        post_first_job: "Publiez votre premier emploi",
        close_job: "Fermer l'emploi",
        no_worker_profile: "Vous n'avez pas encore de profil d'ouvrier.",
        create_worker_profile: "Créer un profil d'ouvrier",
        view_job: "Voir l'emploi",
        contact_us: "Contactez-nous",
        send_message: "Envoyer le message",
        edit_profile: "Modifier mon profil",
        save_profile: "Enregistrer les modifications du profil",
        profile_saved: "Profil enregistré avec succès !",
        leave_rating_worker: "Laisser une note pour cet ouvrier",
        leave_rating_client: "Noter ce client",
        your_rating: "Votre note",
        your_review_comment: "Votre avis / commentaire (optionnel)",
        your_comment: "Votre commentaire (optionnel)",
        submit_rating: "Soumettre la note et le commentaire",
        no_reviews_yet: "Pas encore d'avis. Soyez le premier à noter cet ouvrier !",
        no_client_ratings: "Pas encore de notes pour ce client.",
        login_to_rate: "Veuillez vous connecter ou vous inscrire pour laisser une note et un commentaire.",
        login_to_rate_client: "Veuillez vous connecter pour noter ce client.",
        registered_only_reviews: "Seuls les utilisateurs inscrits peuvent laisser des avis. Votre photo et votre nom apparaîtront avec votre avis.",
        no_comment: "Pas de commentaire",
        rating_5: "5 Étoiles - Excellent",
        rating_4: "4 Étoiles - Très bien",
        rating_3: "3 Étoiles - Bien",
        rating_2: "2 Étoiles - Moyen",
        rating_1: "1 Étoile - Médiocre",
        rating_submitted: "Merci ! Votre note a été soumise.",
        rating_error: "Impossible de soumettre la note. Veuillez réessayer.",
        tell_experience: "Parlez de votre expérience avec cet ouvrier...",
        how_was_client: "Comment s'est passé le travail avec ce client ?",
        about: "À propos",
        contact: "Contact",
        experience: "Expérience",
        availability: "Disponibilité",
        years: "ans",
        no_description: "Pas encore de description.",
        verified: "Vérifié",
        new_badge: "Nouveau",
        report_worker: "Signaler cet ouvrier",
        portfolio: "Portfolio",
        photo: "photo",
        photos: "photos",
        reviews_title: "Avis",
        call_now: "Appeler maintenant",
        whatsapp: "WhatsApp",
        loading_profile: "Chargement du profil...",
        worker_not_found: "Ouvrier introuvable.",
        cannot_connect: "Impossible de se connecter à la base de données.",
        profile_unavailable: "Ce profil d'ouvrier n'est plus disponible.",
        error_loading_profile: "Erreur lors du chargement du profil. Veuillez réessayer.",
        job_description: "Description de l'emploi",
        client_information: "Informations sur le client",
        ratings_for_client: "Notes pour ce client",
        report_job: "Signaler cet emploi",
        reference_photos: "Photos de référence",
        contact_the_client: "Contacter le client :",
        no_phone_provided: "Aucun numéro de téléphone fourni.",
        this_job_is_closed: "Cet emploi est fermé.",
        status_open: "OUVERT — Les ouvriers peuvent postuler",
        status_closed: "FERMÉ — N'accepte plus de candidatures",
        your_job_notice: "C'est votre emploi. Fermez-le depuis votre tableau de bord une fois terminé.",
        job_closed_notice: "Cet emploi est fermé. Publiez un nouvel emploi si vous avez encore besoin d'aide.",
        loading_job: "Chargement de l'emploi...",
        job_not_found: "Emploi introuvable.",
        error_loading_job: "Erreur lors du chargement de l'emploi. Veuillez réessayer.",
        posted: "Publié",
        budget: "Budget",
        not_specified: "Non précisé",
        anonymous: "Anonyme",
        // Homepage urgency slides (FR)
        slide_gen_hook: "L'aide est plus proche que vous ne le pensez",
        slide_gen_promise: "⚡ On s'occupe de vous — de l'aide en environ 1 minute",
        slide_car_hook: "Urgence sur la route ?",
        slide_car_title: "Votre voiture est en panne au milieu de nulle part ?",
        slide_car_p: "Pas de panique. Les mécaniciens auto locaux sur Handy Man peuvent vous remettre en route rapidement.",
        slide_car_promise: "⚡ Mécaniciens à proximité — aide en environ 1 minute",
        slide_car_btn: "Trouver un mécanicien",
        slide_elec_hook: "Problème d'électricité ?",
        slide_elec_title: "Dans le noir et besoin d'un électricien maintenant ?",
        slide_elec_p: "Câblage défectueux, plus de lumière, étincelles dangereuses — trouvez un électricien de confiance dans votre ville tout de suite.",
        slide_elec_promise: "⚡ Électriciens prêts — connexion en environ 1 minute",
        slide_elec_btn: "Trouver un électricien",
        slide_tutor_hook: "Pour l'avenir de vos enfants",
        slide_tutor_title: "Avez-vous besoin d'un tuteur à domicile pour vos enfants ?",
        slide_tutor_p: "Maths, anglais, préparation aux examens — connectez-vous avec des enseignants et tuteurs près de chez vous à travers le Cameroun.",
        slide_tutor_promise: "⚡ Tuteurs disponibles — commencez en environ 1 minute",
        slide_tutor_btn: "Trouver un tuteur",
        slide_job_hook: "Vous cherchez du travail ?",
        slide_job_title: "Avez-vous urgemment besoin d'un emploi ?",
        slide_job_p: "Parcourez les emplois ouverts de vrais clients — plomberie, nettoyage, conduite, construction et plus — puis contactez-les directement.",
        slide_job_promise: "⚡ Nouveaux emplois chaque jour — consultez en environ 1 minute",
        slide_job_btn: "Voir les emplois",
        slide_plumb_hook: "De l'eau partout ?",
        slide_plumb_title: "Tuyau qui fuit ou toilettes bouchées ?",
        slide_plumb_p: "Stoppez les dégâts. Contactez un plombier près de chez vous et lancez la réparation sans stress.",
        slide_plumb_promise: "⚡ Plombiers disponibles — aide en environ 1 minute",
        slide_plumb_btn: "Trouver un plombier",
        slide_clean_hook: "Maison ou bureau en désordre ?",
        slide_clean_title: "Besoin d'un nettoyage — aujourd'hui ?",
        slide_clean_p: "Du grand ménage à l'aide ménagère régulière, trouvez des agents de nettoyage fiables près de chez vous.",
        slide_clean_promise: "⚡ Agents de nettoyage prêts — réservez en environ 1 minute",
        slide_clean_btn: "Trouver des agents de nettoyage",
        slide_build_hook: "Construction ou rénovation ?",
        slide_build_title: "Besoin d'un maçon, menuisier ou constructeur ?",
        slide_build_p: "Des petites réparations aux grands projets — ouvriers du bâtiment qualifiés à Buea, Douala, Yaoundé et au-delà.",
        slide_build_promise: "⚡ Constructeurs à proximité — connexion en environ 1 minute",
        slide_build_btn: "Trouver des constructeurs",
        slide_post_this: "Publier cet emploi",
        // Why Our Services Are Special (FR)
        why_title: "Pourquoi nos services sont spéciaux",
        why_intro: "Handy Man Cameroun est conçu pour la vraie vie au Cameroun — confiance, sécurité et rapidité quand vous avez besoin d'aide à la maison, sur la route ou au travail.",
        why_1_title: "Nous vérifions les ouvriers",
        why_1_text: "Chaque profil passe par notre processus pour que vous vous connectiez avec de vraies personnes — pas des inconnus au hasard en ligne.",
        why_2_title: "Notez les ouvriers après le travail",
        why_2_text: "Les clients peuvent laisser des notes et commentaires honnêtes pour que les meilleurs ouvriers remontent pour tout le monde.",
        why_3_title: "Signalez un mauvais comportement à tout moment",
        why_3_text: "Si quelque chose ne va pas, les clients peuvent signaler un ouvrier en un clic — nous prenons la sécurité au sérieux.",
        why_4_title: "Les ouvriers peuvent aussi signaler les clients",
        why_4_text: "Équité des deux côtés : les ouvriers qualifiés sont aussi protégés si un client est malhonnête ou abusif.",
        why_5_title: "Équipe de litiges dédiée",
        why_5_text: "Notre service des litiges examine les cas et intervient pour que les problèmes ne restent pas bloqués entre deux personnes seules.",
        why_6_title: "Techniciens dans votre localité et quartier",
        why_6_text: "L'aide est locale — trouvez plombiers, électriciens et autres pros dans votre ville, quartier et alentours.",
        cat_Plumbing: "Plomberie",
        cat_Electrical: "Électricité",
        cat_Carpentry: "Menuiserie",
        cat_Cleaning: "Nettoyage",
        cat_Painting: "Peinture",
        cat_Masonry: "Maçonnerie",
        cat_Builder: "Constructeur",
        cat_Welder: "Soudeur",
        cat_Auto_Mechanics: "Mécanique auto",
        cat_Phone_Laptop_Repair: "Réparation téléphone/ordinateur",
        cat_Hairdressing: "Coiffure",
        cat_Catering: "Restauration",
        cat_Cook: "Cuisinier",
        cat_Nanny: "Nounou",
        cat_House_help: "Aide ménagère",
        cat_General_Labour: "Main-d'œuvre générale",
        cat_Laundry_services: "Services de blanchisserie",
        cat_Transporter: "Transporteur",
        cat_Drivers: "Chauffeurs",
        cat_Errands: "Courses",
        cat_Construction_Engineer: "Ingénieur en construction",
        cat_Teacher_Tutors: "Enseignant/Tuteurs",
        cat_Lawyer: "Avocat",
        cat_Family_Doctors: "Médecins de famille",
        cat_Stay_at_Home_Nurse: "Infirmier(ère) à domicile",
        cat_Security_Guard: "Agent de sécurité",
        cat_Gardener: "Jardinier",
        cat_General_Electronics_Repairs: "Réparations électroniques générales",
        cat_Solar_Installations: "Installations solaires",
        cat_Fashion_Designer: "Styliste / Couture",
        cat_Web_Designer: "Concepteur web",
        cat_Tiler: "Carreleur",
        cat_Staff_Man: "Homme de chantier",
        cat_Blocks_Supplies: "Fourniture de parpaings",
                nav_faq: "FAQ",
        report_title: "🚩 Signaler un problème",
        report_sub: "Aidez-nous à garder Handy Man sûr et digne de confiance à travers le Cameroun.",
        report_reason_label: "Raison *",
        report_select_reason: "Sélectionnez une raison",
        report_reason_fake: "Faux profil ou identité",
        report_reason_behavior: "Comportement inapproprié",
        report_reason_scam: "Arnaque ou fraude",
        report_reason_job: "Emploi non conforme à la description",
        report_reason_payment: "Problème de paiement",
        report_reason_other: "Autre",
        report_details_label: "Détails *",
        report_details_placeholder: "Veuillez décrire le problème en détail...",
        report_submit: "Soumettre le signalement",
        report_target_worker: "Signalement d'un profil d'ouvrier",
        report_target_job: "Signalement d'une offre d'emploi",
        report_success: "Signalement soumis avec succès. Notre équipe l'examinera sous peu.",
        report_error: "Erreur lors de l'envoi du signalement : ",
        enter_town_placeholder: "Entrez votre ville",
        custom_skill_placeholder: "Entrez votre compétence ou catégorie (max 5 mots)",
        max_five_words: "Maximum 5 mots. Les mots supplémentaires sont supprimés automatiquement.",
        profile_photo_optional: "Photo de profil (optionnel)",
        photo_hint_camera: "Choisissez depuis la galerie ou prenez une photo avec votre appareil.",
        portfolio_photos_optional: "Photos de portfolio (jusqu'à 2, optionnel)",
        creating_profile: "Création du profil...",
        please_login_first: "Veuillez d'abord vous connecter.",
        fill_required_fields: "Veuillez remplir tous les champs obligatoires.",
        profile_created_success: "Profil créé avec succès ! Redirection...",
        something_went_wrong: "Une erreur s'est produite. Veuillez réessayer.",
        faq_title: "Questions fréquemment posées",
        faq_intro: "Tout ce que vous devez savoir pour trouver de l'aide locale de confiance ou offrir vos services sur Handy Man Cameroun.",
        faq_q1: "Qu'est-ce que Handy Man Cameroun ?",
        faq_a1: "Handy Man Cameroun est une place de marché en ligne gratuite qui met en relation les personnes ayant besoin de services (clients) avec des ouvriers locaux qualifiés : plombiers, électriciens, agents de nettoyage, menuisiers, nounous, peintres, maçons et bien d'autres à travers le Cameroun.",
        faq_q2: "Handy Man Cameroun est-il gratuit ?",
        faq_a2: "Oui. Parcourir les ouvriers, publier des emplois, créer un profil d'ouvrier et contacter les ouvriers est entièrement gratuit. Il n'y a aucun frais caché sur la plateforme.",
        faq_q3: "Quelles villes et localités Handy Man Cameroun couvre-t-il ?",
        faq_a3: "Nous prenons en charge les ouvriers et emplois à Buea, Limbe, Douala, Yaoundé, Bamenda, Bafoussam, Kribi, Kumba, Garoua, Maroua, Ngaoundéré, Bertoua, Ebolowa, Dschang, Nkongsamba, Edéa, Mutengene, Tiko et de nombreuses autres villes à travers le Cameroun. Vous pouvez aussi indiquer une ville personnalisée.",
        faq_q4: "Comment trouver un ouvrier ?",
        faq_a4_part1: "Allez sur la page",
        faq_a4_part2: ". Vous pouvez filtrer par catégorie ou ville, ou taper une compétence ou un nom dans la barre de recherche. Cliquez sur une carte d'ouvrier pour voir son profil complet, photos de portfolio, notes et boutons de contact (WhatsApp ou Appel).",
        faq_q5: "Comment publier un emploi ?",
        faq_a5_part1: "Créez un compte gratuit sur la page",
        faq_a5_part2: ", puis allez sur",
        faq_a5_part3: "Remplissez le titre, la catégorie, la description, la ville et le budget optionnel. Les ouvriers de cette catégorie seront notifiés automatiquement.",
        faq_q6: "Comment devenir ouvrier / prestataire de services ?",
        faq_a6_part1: "Inscrivez-vous gratuitement et choisissez « Je veux offrir des services (Ouvrier) », ou connectez-vous et visitez",
        faq_a6_part2: "Ajoutez votre ville, compétence principale/catégorie, description des services, années d'expérience et photos optionnelles. Votre profil apparaîtra sur la page Trouver des ouvriers pour que les clients puissent vous contacter.",
        faq_q7: "Comment fonctionnent les paiements ?",
        faq_a7: "Handy Man Cameroun ne traite ni ne conserve aucun paiement. Les clients et ouvriers conviennent du prix et du mode de paiement directement (espèces, MTN Mobile Money, Orange Money, etc.). Discutez et convenez clairement du prix avant le début des travaux.",
        faq_q8: "Est-il sûr de contacter des ouvriers ou clients ?",
        faq_a8: "Nous recommandons fortement de vérifier les notes et avis avant d'engager ou d'accepter un travail. Rencontrez-vous dans des lieux publics si possible, vérifiez l'identité, et n'envoyez jamais d'argent à l'avance à quelqu'un que vous n'avez pas rencontré. Utilisez le bouton Signaler sur tout profil ou emploi en cas de problème.",
        faq_q9: "Puis-je utiliser le site en français ?",
        faq_a9: "Oui. Handy Man Cameroun prend en charge l'anglais et le français. De nombreuses pages détectent la langue de votre navigateur ou proposent un sélecteur de langue.",
        faq_q10: "Comment signaler un problème, une arnaque ou un faux profil ?",
        faq_a10_part1: "Sur chaque profil d'ouvrier et page d'emploi vous trouverez un bouton « Signaler ». Vous pouvez aussi nous envoyer un message via la page",
        faq_a10_part2: ". Notre équipe examine chaque signalement aussi rapidement que possible.",
        faq_q11: "Ai-je besoin d'un compte pour parcourir les ouvriers ou emplois ?",
        faq_a11: "Non. Tout le monde peut parcourir les ouvriers et les emplois ouverts sans créer de compte. Vous n'avez besoin d'un compte gratuit que pour publier un emploi, créer un profil d'ouvrier, laisser des notes ou accéder à votre tableau de bord.",
        faq_cta_title: "Vous avez encore des questions ?",
        faq_cta_text: "Nous sommes heureux de vous aider. Contactez-nous à tout moment.",
        welcome_back: "Bon retour",
        show_password: "Afficher",
        hide_password: "Masquer",
        phone_hint: "Utilisé pour les appels et le contact WhatsApp.",
        confirm_password_hint: "Entrez le même mot de passe une seconde fois pour confirmer.",
        i_am_a: "Je suis : *",
        town_job_label: "Ville où se trouve le travail *",
        category_hire_label: "Quel type d'ouvrier / service souhaitez-vous engager ? *",
        category_skill_label: "Votre compétence principale / catégorie de service *",
        select_service_type: "Sélectionnez le type de service dont vous avez besoin",
        choose_gallery_or_camera: "📷 Choisir depuis la galerie ou prendre une photo",
        jpeg_png_hint: "JPEG ou PNG. Sur téléphone vous pouvez choisir Galerie ou Caméra.",
        photos_past_work: "📸 Photos de vos travaux passés",
        select_up_to_2: "Sélectionnez jusqu'à 2 images.",
        area_quarter_optional: "Quartier / Zone (optionnel)",
        reference_photos_optional: "Photos de référence (optionnel, max 2)",
        photos_work_needed: "📷 Photos du travail à faire",
        not_required_max_2: "Non obligatoire. Max 2 images.",
        max_two_photos: "Maximum 2 photos. Seules les 2 premières seront utilisées.",
        cannot_connect_refresh: "Impossible de se connecter. Veuillez actualiser.",
        login_success: "Connexion réussie ! Redirection...",
        password_min_6: "Le mot de passe doit contenir au moins 6 caractères.",
        creating_account: "Création du compte...",
        check_email_confirm: "Compte créé. Vérifiez votre e-mail pour confirmer, puis connectez-vous.",
        uploading_photo: "Téléchargement de la photo de profil...",
        uploading_portfolio: "Téléchargement du portfolio...",
        uploading_reference: "Téléchargement des photos de référence...",
        account_profile_error: "Compte créé mais erreur de profil : ",
        account_worker_error: "Compte créé mais erreur de profil ouvrier : ",
        account_job_error: "Compte créé mais erreur de publication d'emploi : ",
        account_created_success: "Compte créé avec succès ! Redirection...",
        admin_title: "⚙️ Administrateur",
        admin_access_text: "Vous avez un accès administrateur. Ouvrez le panneau de contrôle complet :",
        open_admin_panel: "Ouvrir le panneau admin",
        profile_text_note: "Ce texte apparaît sur votre profil public. Le changement de langue modifie les libellés de l'interface ; votre texte libre reste tel que vous l'avez écrit.",
        available: "Disponible",
        busy: "Occupé",
        location_town_label: "Lieu / Ville",
        fullname_required: "Le nom complet est obligatoire",
        open_status: "Ouvert",
        closed_status: "Fermé",
        confirm_close_job: "Voulez-vous vraiment fermer cet emploi ?",
        job_closed_success: "Emploi fermé avec succès !",
        location_label: "Lieu",
        phone_label_short: "Téléphone",
        not_set: "Non défini",
        rating_label: "Note",
        status_label: "Statut",
        update_portfolio: "Mettre à jour les photos de portfolio (max 2)",
        upload_portfolio: "Télécharger les photos de portfolio",
        portfolio_updated: "Portfolio mis à jour !",
        no_category_set: "Aucune catégorie définie sur votre profil.",
        no_open_jobs_category: "Aucun emploi ouvert dans votre catégorie pour le moment.",
        negotiable: "Négociable",
        client_label: "Client",
        no_disputes: "Vous n'avez aucun litige ou signalement.",
        report_title_short: "Signalement",
        registered_only_short: "Seuls les utilisateurs inscrits peuvent laisser des notes et commentaires.",
        register_login: "S'inscrire / Connexion",
        register_login_free: "S'inscrire / Connexion gratuite",
        contact_locked_title: "Les coordonnées sont réservées aux utilisateurs inscrits.",
        contact_locked_worker: "Créez un compte gratuit pour appeler ou contacter cet ouvrier via WhatsApp et laisser des notes.",
        gate_worker_title: "Le profil complet est réservé aux utilisateurs inscrits",
        gate_worker_text: "Vous pouvez voir le nom, la catégorie, le lieu et le résumé de cet ouvrier. Pour voir les coordonnées (téléphone / WhatsApp) et noter ou commenter, veuillez vous inscrire ou vous connecter — c'est gratuit.",
        back_to_workers: "Retour aux ouvriers",
        select_valid_rating: "Veuillez sélectionner une note valide.",
        registered_only_clients: "Seuls les utilisateurs inscrits peuvent noter les clients.",
        contact_locked_job: "Créez un compte gratuit pour appeler ou contacter le client via WhatsApp.",
        gate_job_title: "Le contact du client est réservé aux utilisateurs inscrits",
        gate_job_text: "Vous pouvez voir le titre, la catégorie, le lieu, le budget et la description de cet emploi. Pour voir le téléphone / WhatsApp du client et le contacter, veuillez vous inscrire ou vous connecter — c'est gratuit.",
        back_to_jobs: "Retour aux emplois",
        client_id_missing: "Identifiant client manquant.",
        reviewer: "Auteur de l'avis",
        cat_Others: "Autres"
    }
};

function t(key) {
    var lang = localStorage.getItem('handyman_lang') || 'en';
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
}

function getCategoryDisplayName(englishName) {
    if (!englishName) return '';
    var name = String(englishName).trim();
    // If a raw translation key was ever stored, show a clean label
    if (name.indexOf('cat_') === 0) {
        name = name.slice(4).replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
    }
    var key = 'cat_' + name.replace(/[\s\/]+/g, '_');
    var lang = localStorage.getItem('handyman_lang') || 'en';
    var translated = (I18N[lang] && I18N[lang][key]) || (I18N.en && I18N.en[key]);
    // Never return the cat_ key itself — always a human label
    return translated || name;
}

function setLanguage(lang) {
    if (lang !== 'en' && lang !== 'fr') lang = 'en';
    localStorage.setItem('handyman_lang', lang);
    applyLanguage();
}

function applyLanguage() {
    var lang = localStorage.getItem('handyman_lang') || 'en';
    document.documentElement.lang = lang;

    var enBtn = document.getElementById('langEn');
    var frBtn = document.getElementById('langFr');
    if (enBtn) enBtn.classList.toggle('active', lang === 'en');
    if (frBtn) frBtn.classList.toggle('active', lang === 'fr');

    document.querySelectorAll('[data-i18n]').forEach(function(el) {
        var key = el.getAttribute('data-i18n');
        if (!key) return;
        var text = t(key);
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            el.placeholder = text;
        } else {
            el.textContent = text;
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function(el) {
        var key = el.getAttribute('data-i18n-placeholder');
        if (key) el.placeholder = t(key);
    });

    var nav = document.getElementById('nav');
    if (nav) {
        var links = nav.querySelectorAll('a');
        links.forEach(function(a) {
            var href = (a.getAttribute('href') || '').toLowerCase();
            if (href.includes('index.html') || href === '/' || href === '') {
                if (!a.classList.contains('logo') && !a.hasAttribute('data-i18n')) a.textContent = t('nav_home');
            } else if (href.includes('workers.html') && !a.hasAttribute('data-i18n')) {
                a.textContent = t('nav_workers');
            } else if (href.includes('jobs.html') && !a.hasAttribute('data-i18n')) {
                a.textContent = t('nav_jobs');
            } else if (href.includes('contact.html') && !a.hasAttribute('data-i18n')) {
                a.textContent = t('nav_contact');
            } else if ((href.includes('join.html') || (href.includes('login.html') && a.id !== 'authBtn')) && !a.hasAttribute('data-i18n')) {
                a.textContent = t('nav_join');
            } else if (href.includes('post-job.html') && !a.hasAttribute('data-i18n')) {
                a.textContent = t('nav_post');
            }
        });
    }

    var dash = document.getElementById('navDashboard');
    if (dash) dash.textContent = t('nav_profile');

    var authBtn = document.getElementById('authBtn');
    if (authBtn) {
        if (currentUser) {
            authBtn.textContent = t('nav_logout');
        } else {
            authBtn.textContent = t('nav_login');
        }
    }

    var title = document.querySelector('.search-page h1');
    if (title && !title.hasAttribute('data-i18n')) title.textContent = t('workers_title');

    var searchInput = document.getElementById('searchQuery');
    if (searchInput) searchInput.placeholder = t('search_placeholder');

    var searchBtn = document.querySelector('.search-filters .btn-primary');
    if (searchBtn) searchBtn.textContent = t('search');

    translateAllSelects();

    if (document.getElementById('categoryGrid')) {
        renderCategories(FALLBACK_CATEGORIES);
    }
}

function translateAllSelects() {
    var categorySelectIds = ['categoryFilter', 'jCategory', 'wCategory', 'serviceCategory'];
    categorySelectIds.forEach(function(id) {
        var sel = document.getElementById(id);
        if (!sel) return;
        Array.from(sel.options).forEach(function(opt) {
            var val = (opt.value || '').trim();
            if (!val) {
                if (id === 'categoryFilter') opt.text = t('all_categories');
                else opt.text = t('select_skill');
            } else if (val === 'Others' || val.toLowerCase() === 'others') {
                opt.text = t('cat_Others');
            } else {
                opt.text = getCategoryDisplayName(val);
            }
        });
    });

    var townSelectIds = ['townFilter', 'jTown', 'wTown', 'regTown'];
    townSelectIds.forEach(function(id) {
        var sel = document.getElementById(id);
        if (!sel) return;
        Array.from(sel.options).forEach(function(opt) {
            var val = (opt.value || '').trim();
            if (!val) {
                if (id === 'townFilter') opt.text = t('all_towns');
                else opt.text = t('select_town');
            } else if (val === 'Other' || val.toLowerCase() === 'other') {
                opt.text = (opt.textContent.toLowerCase().indexOf('specify') !== -1 || opt.textContent.toLowerCase().indexOf('précisez') !== -1) ? t('other') : t('other_simple');
            }
        });
    });
}

// ============================================================================
// SUPABASE INIT
// ============================================================================
window.supabaseReady = new Promise(function(resolve) {
    window._resolveSupabaseReady = resolve;
});

if (typeof window !== 'undefined' && typeof window.supabase !== 'undefined' && typeof window.supabase.createClient === 'function') {
    try {
        if (SUPABASE_URL && SUPABASE_KEY) {
            supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
            window.supabase = supabaseClient;
            console.log('[HandyMan] Supabase client initialized.');
        }
    } catch (e) {
        console.error('[HandyMan] Supabase init failed:', e);
    }
}
if (window._resolveSupabaseReady) {
    window._resolveSupabaseReady(supabaseClient);
}

// ============================================================================
// MOBILE MENU
// ============================================================================
function initMobileMenu() {
    var menuToggle = document.getElementById('menuToggle');
    var nav = document.getElementById('nav');
    if (!menuToggle || !nav) return;

    if (menuToggle.getAttribute('data-menu-ready') === '1') return;
    menuToggle.setAttribute('data-menu-ready', '1');
    menuToggle.setAttribute('type', 'button');
    menuToggle.setAttribute('aria-label', 'Open menu');
    menuToggle.setAttribute('aria-expanded', 'false');

    menuToggle.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        nav.classList.toggle('active');
        menuToggle.setAttribute('aria-expanded', nav.classList.contains('active') ? 'true' : 'false');
    });

    nav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
            nav.classList.remove('active');
            menuToggle.setAttribute('aria-expanded', 'false');
        });
    });

    document.addEventListener('click', function (e) {
        if (!nav.classList.contains('active')) return;
        if (nav.contains(e.target) || menuToggle.contains(e.target)) return;
        nav.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
    });
}

// ============================================================================
// APP INIT
// ============================================================================
document.addEventListener('DOMContentLoaded', async function() {
    initMobileMenu();

    try {
        injectNavExtras();
        injectShareButton();
        injectLanguageSwitcher();
        trackVisitor();
        await checkAuth();
        applyLanguage();

        if (document.getElementById('categoryGrid')) {
            await loadCategories();
        }
        if (document.getElementById('workerGrid')) {
            await loadFeaturedWorkers();
        }
        if (document.getElementById('carouselDots')) {
            initCarousel();
        }

        var menuToggle = document.getElementById('menuToggle');
        if (menuToggle && menuToggle.getAttribute('data-menu-ready') !== '1') {
            menuToggle.addEventListener('click', function() {
                var n = document.getElementById('nav');
                if (n) n.classList.toggle('active');
            });
        }
    } catch (err) {
        console.error('[HandyMan] App init error:', err);
        initMobileMenu();
        if (document.getElementById('categoryGrid')) {
            renderCategories(FALLBACK_CATEGORIES);
        }
    }
});

// ============================================================================
// LANGUAGE SWITCHER
// ============================================================================
function injectLanguageSwitcher() {
    if (document.getElementById('langSwitch')) return;

    var switcher = document.createElement('div');
    switcher.id = 'langSwitch';
    switcher.className = 'lang-switch';
    switcher.innerHTML = `
        <button type="button" id="langEn" onclick="setLanguage('en')">EN</button>
        <button type="button" id="langFr" onclick="setLanguage('fr')">FR</button>
    `;
    document.body.appendChild(switcher);

    var style = document.createElement('style');
    style.textContent = `
        .lang-switch {
            position: fixed;
            bottom: 20px;
            left: 20px;
            z-index: 999;
            background: #fff;
            border: 1px solid #e2e8f0;
            border-radius: 24px;
            padding: 4px;
            display: flex;
            gap: 2px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .lang-switch button {
            border: none;
            background: transparent;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: 600;
            cursor: pointer;
            color: #64748b;
        }
        .lang-switch button.active {
            background: #2563eb;
            color: #fff;
        }
    `;
    document.head.appendChild(style);
}

// ============================================================================
// SHARE BUTTON + QR CODE (FIXED URL + QR)
// ============================================================================
function injectShareButton() {
    if (document.getElementById('shareFab')) return;

    var fab = document.createElement('div');
    fab.id = 'shareFab';
    fab.className = 'share-fab';
    fab.innerHTML = '🔗';
    fab.title = 'Share Handy Man';
    fab.setAttribute('aria-label', 'Share Handy Man');
    fab.onclick = openShareModal;
    document.body.appendChild(fab);

    var modal = document.createElement('div');
    modal.id = 'shareModal';
    modal.className = 'share-modal';
    modal.innerHTML = `
        <div class="share-modal-content">
            <div class="share-modal-header">
                <h3>🔗 Share Handy Man</h3>
                <button class="share-close" onclick="closeShareModal()" aria-label="Close">✕</button>
            </div>
            <div class="share-message-box">
                <p id="shareText">🔧 Find trusted local workers in Cameroon! https://handymancameroon.pages.dev/</p>
                <button class="btn-small" onclick="copyShareText()" style="margin-top:12px;">📋 Copy Message</button>
            </div>
            <div class="share-qr-box" style="text-align:center;margin:16px 0 8px;">
                <p style="font-size:0.9rem;color:#64748b;margin-bottom:8px;">Scan this QR code to open the site</p>
                <img id="shareQrImg" src="" alt="QR Code for Handy Man Cameroon" width="180" height="180" style="border:1px solid #e2e8f0;border-radius:8px;padding:8px;background:#fff;max-width:100%;">
            </div>
            <div class="share-buttons">
                <a href="#" id="shareWhatsApp" target="_blank" rel="noopener" class="btn-whatsapp share-btn">📱 WhatsApp</a>
                <a href="#" id="shareFacebook" target="_blank" rel="noopener" class="btn-primary share-btn" style="background:#1877f2;">📘 Facebook</a>
                <a href="#" id="shareTwitter" target="_blank" rel="noopener" class="btn-primary share-btn" style="background:#1da1f2;">🐦 Twitter</a>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', function(e) {
        if (e.target === modal) closeShareModal();
    });
}

function openShareModal() {
    var modal = document.getElementById('shareModal');
    if (!modal) return;

    var shareUrl = 'https://handymancameroon.pages.dev/';
    var shareMessage = '🔧 Find trusted local workers in Cameroon! ' + shareUrl;
    var text = encodeURIComponent(shareMessage);
    var url = encodeURIComponent(shareUrl);

    var shareTextEl = document.getElementById('shareText');
    if (shareTextEl) shareTextEl.textContent = shareMessage;

    var qrImg = document.getElementById('shareQrImg');
    if (qrImg) {
        qrImg.src = 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=' + encodeURIComponent(shareUrl);
    }

    var wa = document.getElementById('shareWhatsApp');
    var fb = document.getElementById('shareFacebook');
    var tw = document.getElementById('shareTwitter');

    if (wa) wa.href = 'https://wa.me/?text=' + text;
    if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + url;
    if (tw) tw.href = 'https://twitter.com/intent/tweet?text=' + text;

    modal.classList.add('active');
}

function closeShareModal() {
    var modal = document.getElementById('shareModal');
    if (modal) modal.classList.remove('active');
}

function copyShareText() {
    var el = document.getElementById('shareText');
    var text = el ? el.textContent : '🔧 Find trusted local workers in Cameroon! https://handymancameroon.pages.dev/';
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function() {
            alert('Message copied!');
        }).catch(function() {
            fallbackCopy(text);
        });
    } else {
        fallbackCopy(text);
    }
}

function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
        document.execCommand('copy');
        alert('Message copied!');
    } catch (e) {
        alert('Could not copy. Please copy manually.');
    }
    document.body.removeChild(ta);
}

// ============================================================================
// FILE UPLOAD
// ============================================================================
async function uploadFile(file, folder, userId) {
    if (!supabaseClient || !file) return null;
    try {
        const uid = userId || (currentUser && currentUser.id) || 'anonymous';
        const fileExt = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
        const safeExt = fileExt || 'jpg';
        const fileName = Date.now() + '_' + Math.random().toString(36).substring(2, 11) + '.' + safeExt;
        const filePath = folder + '/' + uid + '/' + fileName;

        const { error: uploadError } = await supabaseClient.storage
            .from('handyman-files')
            .upload(filePath, file, { cacheControl: '3600', upsert: false });

        if (uploadError) {
            console.error('[HandyMan] Upload error:', uploadError);
            return null;
        }

        const { data } = supabaseClient.storage.from('handyman-files').getPublicUrl(filePath);
        return data && data.publicUrl ? data.publicUrl : null;
    } catch (err) {
        console.error('[HandyMan] Upload exception:', err);
        return null;
    }
}

async function uploadMultipleFiles(fileList, folder, userId, maxCount) {
    const urls = [];
    const files = Array.from(fileList || []).slice(0, maxCount || 2);
    for (var i = 0; i < files.length; i++) {
        var f = files[i];
        if (!f.type || !f.type.startsWith('image/')) continue;
        var url = await uploadFile(f, folder, userId);
        if (url) urls.push(url);
    }
    return urls;
}

// ============================================================================
// NAV EXTRAS
// ============================================================================
function injectNavExtras() {
    var nav = document.getElementById('nav');
    if (!nav || nav.querySelector('#navDashboard')) return;

    var dashLink = document.createElement('a');
    dashLink.href = 'dashboard.html';
    dashLink.className = 'btn-secondary';
    dashLink.id = 'navDashboard';
    dashLink.textContent = t('nav_profile');
    dashLink.style.display = 'none';
    var authBtn = nav.querySelector('#authBtn');
    if (authBtn) nav.insertBefore(dashLink, authBtn);

    var bellContainer = document.createElement('div');
    bellContainer.className = 'nav-bell';
    bellContainer.id = 'navBell';
    bellContainer.innerHTML = '🔔<span class="bell-count" id="bellCount" style="display:none;">0</span>';
    bellContainer.style.display = 'none';
    bellContainer.onclick = function(e) {
        e.stopPropagation();
        toggleNotifications();
    };
    if (authBtn) nav.insertBefore(bellContainer, authBtn);

    var dropdown = document.createElement('div');
    dropdown.className = 'notification-dropdown';
    dropdown.id = 'notificationDropdown';
    dropdown.innerHTML = '<div class="notification-header">🔔 Notifications</div><div class="notification-list" id="notificationList"><p class="notification-empty">Loading...</p></div>';
    document.body.appendChild(dropdown);

    document.addEventListener('click', function(e) {
        var d = document.getElementById('notificationDropdown');
        var b = document.getElementById('navBell');
        if (d && b && !d.contains(e.target) && !b.contains(e.target)) {
            d.classList.remove('active');
        }
    });
}

// ============================================================================
// ANALYTICS
// ============================================================================
async function trackVisitor() {
    if (!supabaseClient || sessionStorage.getItem('visitorTracked')) return;
    try {
        var today = new Date().toISOString().slice(0, 10);
        var { data: stats } = await supabaseClient
            .from('site_stats')
            .select('total_visitors, visitors_today, visitors_today_date')
            .eq('id', 1)
            .single();

        if (stats) {
            var visitorsToday = stats.visitors_today || 0;
            if (stats.visitors_today_date !== today) {
                visitorsToday = 1;
            } else {
                visitorsToday = (stats.visitors_today || 0) + 1;
            }
            await supabaseClient.from('site_stats').update({
                total_visitors: (stats.total_visitors || 0) + 1,
                visitors_today: visitorsToday,
                visitors_today_date: today,
                last_updated: new Date().toISOString()
            }).eq('id', 1);
        }
        sessionStorage.setItem('visitorTracked', 'true');
    } catch (e) {
        console.log('[HandyMan] Visitor tracking skipped');
    }
}

// ============================================================================
// AUTH
// ============================================================================
async function checkAuth() {
    try {
        if (!supabaseClient) {
            currentUser = null;
            currentProfile = null;
            updateAuthUI();
            return;
        }

        var result = await supabaseClient.auth.getUser();
        var user = result && result.data ? result.data.user : null;
        var error = result ? result.error : null;

        if (error) {
            console.log('[HandyMan] Auth session invalid, clearing:', error.message);
            try { await supabaseClient.auth.signOut(); } catch (e) {}
            currentUser = null;
            currentProfile = null;
            updateAuthUI();
            return;
        }

        currentUser = user;
        if (user) {
            var { data: profile } = await supabaseClient
                .from('profiles')
                .select('is_admin, full_name, phone, avatar_url')
                .eq('id', user.id)
                .single();
            currentProfile = profile;
            loadNotifications();
            startNotificationPolling();
        }
        updateAuthUI();
    } catch (e) {
        console.log('[HandyMan] Auth check failed:', e.message);
        currentUser = null;
        currentProfile = null;
        updateAuthUI();
    }
}

function isAdmin() {
    if (currentProfile && currentProfile.is_admin === true) return true;
    return false;
}

function updateAuthUI() {
    var authBtn = document.getElementById('authBtn');
    var dashLink = document.getElementById('navDashboard');
    var bell = document.getElementById('navBell');
    if (!authBtn) return;

    if (currentUser && supabaseClient) {
        authBtn.textContent = t('nav_logout');
        authBtn.href = '#';
        authBtn.onclick = async function(e) {
            e.preventDefault();
            try {
                await supabaseClient.auth.signOut();
                stopNotificationPolling();
            } catch (e) {}
            window.location.reload();
        };
        if (dashLink) {
            dashLink.style.display = 'inline-block';
            dashLink.textContent = t('nav_profile');
        }
        if (bell) bell.style.display = 'inline-flex';
    } else {
        authBtn.textContent = t('nav_login');
        authBtn.href = 'login.html';
        authBtn.onclick = null;
        if (dashLink) dashLink.style.display = 'none';
        if (bell) bell.style.display = 'none';
    }
}

// ============================================================================
// NOTIFICATIONS
// ============================================================================
async function loadNotifications() {
    if (!supabaseClient || !currentUser) return;
    try {
        var { data: notifications, error } = await supabaseClient
            .from('notifications')
            .select('*')
            .eq('user_id', currentUser.id)
            .eq('read', false)
            .order('created_at', { ascending: false })
            .limit(20);
        if (error) return;
        renderNotificationBell(notifications ? notifications.length : 0);
        renderNotificationList(notifications || []);
    } catch (err) {}
}

function renderNotificationBell(count) {
    var bellCount = document.getElementById('bellCount');
    if (!bellCount) return;
    var nextText = count > 9 ? '9+' : String(count);
    var nextDisplay = count > 0 ? 'flex' : 'none';
    if (bellCount.textContent !== nextText) bellCount.textContent = nextText;
    if (bellCount.style.display !== nextDisplay) bellCount.style.display = nextDisplay;
}

function toggleNotifications() {
    var dropdown = document.getElementById('notificationDropdown');
    if (!dropdown) return;
    dropdown.classList.toggle('active');
    if (dropdown.classList.contains('active')) loadNotifications();
}

function renderNotificationList(notifications) {
    var list = document.getElementById('notificationList');
    if (!list) return;
    var dropdown = document.getElementById('notificationDropdown');
    if (dropdown && !dropdown.classList.contains('active')) {
        return;
    }
    if (!notifications || notifications.length === 0) {
        list.innerHTML = '<p class="notification-empty">No new notifications</p>';
        return;
    }
    list.innerHTML = notifications.map(function(n) {
        return '<div class="notification-item ' + (n.read ? 'read' : 'unread') + '" onclick="handleNotificationClick(\'' + n.id + '\', \'' + (n.job_id || '') + '\')">' +
            '<p class="notification-msg">' + escapeHtml(n.message) + '</p>' +
            '<span class="notification-time">' + timeAgo(n.created_at) + '</span>' +
            '</div>';
    }).join('');
}

async function handleNotificationClick(notificationId, jobId) {
    if (supabaseClient && notificationId) {
        await supabaseClient.from('notifications').update({ read: true }).eq('id', notificationId);
        loadNotifications();
    }
    if (jobId) window.location.href = 'job.html?id=' + jobId;
}

function startNotificationPolling() {
    if (notificationPollingInterval) return;
    loadNotifications();
    notificationPollingInterval = setInterval(function() {
        if (currentUser) loadNotifications();
    }, 30000);
}

function stopNotificationPolling() {
    if (notificationPollingInterval) {
        clearInterval(notificationPollingInterval);
        notificationPollingInterval = null;
    }
}

// ============================================================================
// CATEGORIES & FEATURED WORKERS
// ============================================================================
async function loadCategories() {
    var grid = document.getElementById('categoryGrid');
    if (!grid) return;
    if (!supabaseClient) {
        renderCategories(FALLBACK_CATEGORIES);
        return;
    }
    try {
        var { data: categories, error } = await supabaseClient.from('categories').select('*').limit(30);
        if (error || !categories || categories.length === 0) {
            renderCategories(FALLBACK_CATEGORIES);
            return;
        }
        renderCategories(categories);
    } catch (err) {
        renderCategories(FALLBACK_CATEGORIES);
    }
}

function renderCategories(categories) {
    var grid = document.getElementById('categoryGrid');
    if (!grid) return;
    grid.innerHTML = categories.map(function(cat) {
        var displayName = getCategoryDisplayName(cat.name);
        return '<div class="category-card" onclick="searchByCategory(\'' + cat.name + '\')">' +
            '<div class="category-icon">' + (cat.icon || '🔧') + '</div>' +
            '<h3>' + displayName + '</h3>' +
            '<p>' + (cat.description || '') + '</p>' +
            '</div>';
    }).join('');
}

async function loadFeaturedWorkers() {
    var grid = document.getElementById('workerGrid');
    if (!grid) return;
    if (!supabaseClient) {
        grid.innerHTML = '<p class="empty">No workers yet.</p>';
        return;
    }
    try {
        var { data: workers, error } = await supabaseClient
            .from('worker_details')
            .select('*, profiles(full_name, avatar_url, location)')
            .eq('availability', 'Available')
            .order('sort_order', { ascending: true })
            .order('rating', { ascending: false })
            .limit(6);
        if (error || !workers || workers.length === 0) {
            grid.innerHTML = '<p class="empty">No workers yet.</p>';
            return;
        }
        renderWorkers(workers, grid);
    } catch (err) {
        grid.innerHTML = '<p class="empty">No workers yet.</p>';
    }
}

function renderWorkers(workers, container) {
    if (!container) return;
    container.innerHTML = workers.map(function(w) {
        var avatar = (w.profiles && w.profiles.avatar_url) ? w.profiles.avatar_url : 'https://via.placeholder.com/80?text=No+Photo';
        var name = escapeHtml((w.profiles && w.profiles.full_name) ? w.profiles.full_name : 'Unknown');
        var location = escapeHtml((w.profiles && w.profiles.location) ? w.profiles.location : 'Cameroon');
        var catDisplay = getCategoryDisplayName(w.category || 'Others');
        var verifiedBadge = w.verified
            ? ' <span class="badge" style="font-size:0.7rem; vertical-align:middle; margin-left:4px;">✓ ' + t('verified') + '</span>'
            : '';
        return '<div class="worker-card" onclick="viewWorker(\'' + w.id + '\')">' +
            '<div class="worker-avatar">' +
            '<img src="' + avatar + '" alt="' + name + '" width="80" height="80" loading="lazy" onerror="this.src=\'https://via.placeholder.com/80?text=No+Photo\'">' +
            '</div>' +
            '<h3>' + name + verifiedBadge + '</h3>' +
            '<p class="worker-category">' + catDisplay + '</p>' +
            '<p class="worker-location">📍 ' + location + '</p>' +
            '<div class="worker-rating">' + '⭐'.repeat(Math.round(w.rating || 0)) + ' (' + (w.review_count || 0) + ' ' + t('reviews') + ')</div>' +
            '<button class="btn-small">' + t('view_profile') + '</button>' +
            '</div>';
    }).join('');
}

// ============================================================================
// CAROUSEL & HELPERS
// ============================================================================
function initCarousel() {
    var slides = document.querySelectorAll('.carousel-slide');
    var dotsContainer = document.getElementById('carouselDots');
    if (!slides.length || !dotsContainer) return;
    if (carouselInterval) {
        clearInterval(carouselInterval);
        carouselInterval = null;
    }
    dotsContainer.innerHTML = '';
    slides.forEach(function(_, i) {
        var dot = document.createElement('div');
        dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
        dot.onclick = function() { goToSlide(i); };
        dotsContainer.appendChild(dot);
    });
    var current = 0;
    function goToSlide(index) {
        slides.forEach(function(s, i) {
            s.classList.toggle('active', i === index);
        });
        var dots = dotsContainer.querySelectorAll('.carousel-dot');
        dots.forEach(function(d, i) {
            d.classList.toggle('active', i === index);
        });
        current = index;
    }
    carouselInterval = setInterval(function() {
        goToSlide((current + 1) % slides.length);
    }, 5000);
}

function searchWorkers() {
    var query = document.getElementById('searchInput');
    if (query && query.value) {
        window.location.href = 'workers.html?q=' + encodeURIComponent(query.value);
    }
}

function searchByCategory(category) {
    window.location.href = 'workers.html?category=' + encodeURIComponent(category);
}

function viewWorker(id) {
    window.location.href = 'worker.html?id=' + id;
}

function viewJob(id) {
    window.location.href = 'job.html?id=' + id;
}

function escapeHtml(text) {
    if (!text) return '';
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function timeAgo(dateString) {
    var date = new Date(dateString);
    var now = new Date();
    var seconds = Math.floor((now - date) / 1000);
    if (seconds < 60) return 'Just now';
    var minutes = Math.floor(seconds / 60);
    if (minutes < 60) return minutes + 'm ago';
    var hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + 'h ago';
    var days = Math.floor(hours / 24);
    return days + 'd ago';
}

function buildContactLinks(phone) {
    var digits = (phone || '').replace(/\D/g, '');
    var local = digits;
    if (local.startsWith('237')) local = local.slice(3);
    if (local.length < 8) return { wa: '#', call: '#' };
    return {
        wa: 'https://wa.me/237' + local,
        call: 'tel:+237' + local
    };
}
// ============================================================================
// WORKER OF THE DAY
// ============================================================================
async function loadWorkerOfTheDay() {
    if (!supabaseClient) return;
    try {
        var today = new Date().getDay(); // 0 = Sunday ... 6 = Saturday

        var { data: row, error } = await supabaseClient
            .from('worker_of_the_day')
            .select('worker_id')
            .eq('day_of_week', today)
            .maybeSingle();

        if (error || !row || !row.worker_id) {
            // hide both cards
            var d = document.getElementById('workerOfDayDesktop');
            var m = document.getElementById('workerOfDayMobile');
            if (d) d.style.display = 'none';
            if (m) m.style.display = 'none';
            return;
        }

        // Load worker profile + details
        var { data: profile } = await supabaseClient
            .from('profiles')
            .select('id, full_name, avatar_url, location')
            .eq('id', row.worker_id)
            .eq('is_deleted', false)
            .maybeSingle();

        if (!profile) return;

        var { data: details } = await supabaseClient
            .from('worker_details')
            .select('category, rating, review_count, neighbourhood')
            .eq('id', row.worker_id)
            .maybeSingle();

        var name = profile.full_name || 'Worker';
        var avatar = profile.avatar_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(name) + '&background=2563eb&color=fff&size=128';
        var category = (details && details.category) ? getCategoryDisplayName(details.category) : '';
        var location = profile.location || 'Cameroon';
        if (details && details.neighbourhood) {
            location = details.neighbourhood + ', ' + location;
        }
        var rating = (details && details.rating) ? details.rating : 0;
        var reviews = (details && details.review_count) ? details.review_count : 0;

        var html = `
            <div class="wod-badge">⭐ Worker of the Day</div>
            <img src="${avatar}" alt="${escapeHtml(name)}" onerror="this.src='https://ui-avatars.com/api/?name=W&background=2563eb&color=fff&size=128'">
            <h4>${escapeHtml(name)}</h4>
            <div class="wod-cat">${escapeHtml(category)}</div>
            <div class="wod-loc">📍 ${escapeHtml(location)}</div>
            <div class="wod-rating">⭐ ${rating.toFixed(1)} (${reviews} reviews)</div>
        `;

        var desktop = document.getElementById('workerOfDayDesktop');
        var mobile = document.getElementById('workerOfDayMobile');

        if (desktop) {
            desktop.innerHTML = html;
            desktop.style.display = '';
            desktop.onclick = function() { viewWorker(profile.id); };
        }
        if (mobile) {
            mobile.innerHTML = '<div class="worker-of-day-card">' + html + '</div>';
            mobile.style.display = '';
            mobile.querySelector('.worker-of-day-card').onclick = function() { viewWorker(profile.id); };
        }
    } catch (e) {
        console.log('[HandyMan] Worker of the Day skipped:', e.message);
    }
}
window.loadWorkerOfTheDay = loadWorkerOfTheDay;
// Expose needed functions
window.setLanguage = setLanguage;
window.t = t;
window.getCategoryDisplayName = getCategoryDisplayName;
window.checkAuth = checkAuth;
window.isAdmin = isAdmin;
window.updateAuthUI = updateAuthUI;
window.uploadFile = uploadFile;
window.uploadMultipleFiles = uploadMultipleFiles;
window.renderWorkers = renderWorkers;
window.viewWorker = viewWorker;
window.viewJob = viewJob;
window.searchByCategory = searchByCategory;
window.initMobileMenu = initMobileMenu;
window.escapeHtml = escapeHtml;
window.openShareModal = openShareModal;
window.closeShareModal = closeShareModal;
window.copyShareText = copyShareText;
window.handleNotificationClick = handleNotificationClick;
window.applyLanguage = applyLanguage;
