// Scene list for the Term 2 explainer. `from` = index of the script line (timing.json) the scene starts on.
// Every `cue` is a phrase from the voiceover; the item appears when it is spoken.
import {C} from './chalk';
import type {ClassifyData, ColumnsData, DefData, FlowData, GlossData, GridData, HubData, TitleData, VersusData} from './kinds';
import type {CycleData, DiaryData, OrgData, OutroData, StandardsData, StepsData} from './kinds2';

export type Scene = (TitleData | DefData | GlossData | GridData | FlowData | VersusData | ClassifyData | HubData | ColumnsData | StandardsData | OrgData | DiaryData | CycleData | StepsData | OutroData) ;

const ICT = {subject: 'ICT 9 · Telecommunications', subjectColor: C.blue};
const HE = {subject: 'H.E. · Hotel Services', subjectColor: C.pink};

export const SCENES: Scene[] = [
	// ===================== ICT 9 =====================
	{kind: 'title', from: 0, lesson: 'Lesson 2', title: 'Contact Center Jargon & Computer Literacy', icon: 'Headset', ...ICT, part: 'Part 1 · ICT 9'},
	{
		kind: 'def', from: 1, term: 'Jargon', icon: 'MessagesSquare', textLine: 1,
		text: 'Specialized words, abbreviations and phrases used by Contact Center employees.',
		chipTitle: {text: 'Why use jargon?', cue: 'it makes'},
		chips: [
			{label: 'Faster', icon: 'Zap', cue: 'faster'},
			{label: 'Clearer', icon: 'Sparkles', cue: 'clearer'},
			{label: 'Professional', icon: 'Briefcase', cue: 'professional'},
			{label: 'Team coordination', icon: 'Users', cue: 'coordinate'},
		],
	},
	{
		kind: 'glossary', from: 3, heading: 'Contact Center Jargon',
		items: [
			{term: 'Agent', meaning: 'The employee who assists customers.', icon: 'Headset', cue: 'agent'},
			{term: 'Customer', full: 'or Caller', meaning: 'The person asking for help.', icon: 'User', cue: 'customer or caller'},
			{term: 'Inbound', full: 'Call', meaning: 'A call received from a customer.', icon: 'PhoneIncoming', cue: 'inbound call'},
			{term: 'Outbound', full: 'Call', meaning: 'A call made by an agent to a customer.', icon: 'PhoneOutgoing', cue: 'outbound call'},
			{term: 'Hold', meaning: 'Pausing the call while checking information.', icon: 'Pause', cue: 'hold pausing'},
			{term: 'Transfer', meaning: 'Moving the call to another agent or department.', icon: 'ArrowRightLeft', cue: 'transfer moving'},
			{term: 'Escalation', meaning: 'Referring the concern to someone with higher authority.', icon: 'TrendingUp', cue: 'escalation'},
			{term: 'Script', meaning: 'A prepared guide for what to say.', icon: 'ScrollText', cue: 'script a prepared'},
			{term: 'Ticket', meaning: 'A recorded concern that needs to be tracked.', icon: 'Ticket', cue: 'ticket'},
		],
	},
	{
		kind: 'glossary', from: 12, heading: 'Jargon: Terms & Acronyms',
		items: [
			{term: 'AHT', full: 'Average Handle Time', meaning: 'How long, on average, a call takes.', icon: 'Timer', cue: 'aht'},
			{term: 'FCR', full: 'First Call Resolution', meaning: 'Solving the concern on the first contact.', icon: 'BadgeCheck', cue: 'fcr'},
			{term: 'QA', full: 'Quality Assurance', meaning: "Checking the agent's work.", icon: 'SearchCheck', cue: 'qa'},
			{term: 'KPI', full: 'Key Performance Indicator', meaning: 'A measure of performance.', icon: 'ChartColumn', cue: 'kpi'},
			{term: 'CSAT', full: 'Customer Satisfaction', meaning: 'How happy the customer is with the service.', icon: 'Smile', cue: 'csat'},
			{term: 'Upselling', meaning: 'Offering a higher-priced upgrade.', icon: 'ArrowUpRight', cue: 'upselling'},
			{term: 'Cross-selling', meaning: 'Offering related products.', icon: 'Shuffle', cue: 'crossselling'},
			{term: 'Wrap-up / ACW', full: 'After-Call Work', meaning: 'Tasks done after the call, like documenting it.', icon: 'ClipboardCheck', cue: 'wrapup'},
			{term: 'Login', meaning: 'Entering a username and password.', icon: 'KeyRound', cue: 'login'},
			{term: 'CRM', full: 'Customer Relationship Management', meaning: 'The system that stores customer information.', icon: 'Database', cue: 'crm'},
		],
	},
	{
		kind: 'grid', from: 22, heading: '10 Computer Literacy Skills', cols: 5, numbered: true,
		items: [
			{label: 'Keyboarding', icon: 'Keyboard', cue: 'keyboarding'},
			{label: 'Mouse & Touchpad', icon: 'Mouse', cue: 'mouse'},
			{label: 'File Management', icon: 'FolderOpen', cue: 'file management'},
			{label: 'Word Processing', icon: 'FileText', cue: 'word processing'},
			{label: 'Internet Browsing', icon: 'Globe', cue: 'internet browsing'},
			{label: 'Email', icon: 'Mail', cue: 'email'},
			{label: 'Spreadsheets', icon: 'Sheet', cue: 'basic spreadsheets'},
			{label: 'Online Chat', icon: 'MessageSquare', cue: 'online chat'},
			{label: 'Multitasking', icon: 'Layers', cue: 'multitasking'},
			{label: 'Troubleshooting', icon: 'Wrench', cue: 'basic troubleshooting'},
		],
	},
	{
		kind: 'flow', from: 23, heading: 'Multitasking means you...',
		items: [
			{label: 'Listen', icon: 'Ear', cue: 'listen'},
			{label: 'Speak', icon: 'Mic', cue: 'speak'},
			{label: 'Type', icon: 'Keyboard', cue: 'type'},
			{label: 'Search', icon: 'Search', cue: 'search'},
			{label: 'Record', icon: 'PenLine', cue: 'record'},
			{label: 'Respond', icon: 'Reply', cue: 'respond'},
		],
	},
	{kind: 'title', from: 24, lesson: 'Lesson 3', title: 'Inbound vs. Outbound Calls', icon: 'ArrowRightLeft', ...ICT},
	{
		kind: 'versus', from: 25, heading: 'Who called whom?',
		left: {
			title: 'Inbound', icon: 'PhoneIncoming', color: C.blue, cue: 'inbound the customer', diagram: ['User', 'Customer', 'Headset', 'Contact Center'],
			items: [
				{label: 'Customer service', cue: 'inbound services are'},
				{label: 'Technical support', cue: 'technical support'},
				{label: 'Billing assistance', cue: 'billing assistance'},
				{label: 'Product information', cue: 'product information'},
				{label: 'Complaint handling', cue: 'complaint handling'},
				{label: 'Order support', cue: 'order support'},
			],
		},
		right: {
			title: 'Outbound', icon: 'PhoneOutgoing', color: C.pink, cue: 'outbound the contact', diagram: ['Headset', 'Contact Center', 'User', 'Customer'],
			items: [
				{label: 'Telemarketing', cue: 'telemarketing'},
				{label: 'Sales', cue: 'sales'},
				{label: 'Customer surveys', cue: 'customer surveys'},
				{label: 'Appointment setting', cue: 'appointment setting'},
				{label: 'Follow-up calls', cue: 'followup calls'},
				{label: 'Payment reminders', cue: 'payment reminders'},
				{label: 'Customer retention', cue: 'customer retention'},
			],
		},
	},
	{
		kind: 'grid', from: 29, heading: '10 Services in Contact Centers', cols: 5, numbered: true,
		items: [
			{label: 'Customer Service', icon: 'Headset', cue: 'customer service'},
			{label: 'Technical Support', icon: 'Wrench', cue: 'technical support'},
			{label: 'Sales', icon: 'ShoppingCart', cue: 'sales'},
			{label: 'Telemarketing', icon: 'Megaphone', cue: 'telemarketing'},
			{label: 'Billing & Account', icon: 'Receipt', cue: 'billing and account'},
			{label: 'Order Taking & Support', icon: 'Package', cue: 'order taking'},
			{label: 'Complaint Handling', icon: 'MessageSquareWarning', cue: 'complaint handling'},
			{label: 'Appointment Setting', icon: 'CalendarCheck', cue: 'appointment setting'},
			{label: 'Customer Surveys', icon: 'ClipboardList', cue: 'customer surveys'},
			{label: 'Follow-up Services', icon: 'RefreshCw', cue: 'followup services'},
		],
	},
	{
		kind: 'classify', from: 30, heading: 'Every call has two labels',
		rows: [
			{situation: 'A customer calls because the internet is down.', icon: 'WifiOff', line: 31, type: 'Inbound', typeCue: 'inbound technical', service: 'Technical Support', serviceCue: 'technical support', color: C.blue},
			{situation: 'An agent calls to offer a new plan.', icon: 'Smartphone', line: 32, type: 'Outbound', typeCue: 'outbound sales', service: 'Sales', serviceCue: 'sales', color: C.pink},
		],
	},
	{kind: 'title', from: 33, lesson: 'Lesson 4', title: 'Duties, Responsibilities, Skills & Attributes', icon: 'UserCheck', ...ICT},
	{
		kind: 'hub', from: 34, heading: 'The Contact Center Employee', center: 'Assists customers through:', icon: 'Headset',
		spokes: [
			{label: 'Phone', icon: 'Phone', cue: 'phone'},
			{label: 'Email', icon: 'Mail', cue: 'email'},
			{label: 'Live chat', icon: 'MessageCircle', cue: 'live chat'},
			{label: 'Social media', icon: 'Share2', cue: 'social media'},
			{label: 'Online messaging', icon: 'Send', cue: 'online messaging'},
		],
		listTitle: 'Examples',
		list: [
			{label: 'Customer Service Rep', icon: 'Headset', cue: 'customer service representatives'},
			{label: 'Technical Support Rep', icon: 'Wrench', cue: 'technical support representatives'},
			{label: 'Sales Rep', icon: 'ShoppingCart', cue: 'sales representatives'},
			{label: 'Quality Analyst', icon: 'SearchCheck', cue: 'quality analysts'},
			{label: 'Team Leader', icon: 'Flag', cue: 'team leaders'},
			{label: 'Trainer', icon: 'GraduationCap', cue: 'trainers'},
		],
	},
	{
		kind: 'grid', from: 36, heading: 'The 7 Duties', cols: 4, numbered: true,
		items: [
			{label: 'Answer calls & messages', icon: 'PhoneCall', cue: 'answer calls'},
			{label: 'Listen to concerns', icon: 'Ear', cue: 'listen to concerns'},
			{label: 'Provide information', icon: 'Info', cue: 'provide information'},
			{label: 'Solve problems', icon: 'Puzzle', cue: 'solve problems'},
			{label: 'Record interactions', icon: 'NotebookPen', cue: 'record interactions'},
			{label: 'Follow company procedures', icon: 'ListChecks', cue: 'follow company'},
			{label: 'Protect customer information', icon: 'ShieldCheck', cue: 'protect customer'},
		],
	},
	{
		kind: 'versus', from: 37, heading: 'Duty vs. Responsibility',
		left: {title: 'Duty', icon: 'ClipboardList', color: C.yellow, cue: 'a duty', big: 'The task', text: 'What you are expected to do.'},
		right: {title: 'Responsibility', icon: 'ShieldCheck', color: C.green, cue: 'a responsibility', big: 'Doing it properly', text: 'Your obligation to do the task the right way.'},
	},
	{
		kind: 'grid', from: 39, heading: 'The 5 Responsibilities', cols: 3, numbered: true,
		items: [
			{label: 'Give accurate information', icon: 'BadgeCheck', cue: 'give accurate'},
			{label: 'Stay professional', icon: 'Briefcase', cue: 'stay professional'},
			{label: 'Meet performance standards', icon: 'Target', cue: 'meet performance'},
			{label: 'Maintain customer satisfaction', icon: 'Smile', cue: 'maintain customer'},
			{label: 'Protect confidential information', icon: 'Lock', cue: 'protect confidential'},
		],
	},
	{
		kind: 'def', from: 40, term: 'Customer Satisfaction', icon: 'Smile', color: C.green, textLine: 40,
		text: 'How pleased a customer is with the service.',
		chipTitle: {text: 'Good communication shows:', cue: 'good communication'},
		chips: [
			{label: 'Empathy', icon: 'Heart', cue: 'empathy'},
			{label: 'Professionalism', icon: 'Briefcase', cue: 'professionalism'},
			{label: 'Respect', icon: 'HeartHandshake', cue: 'respect'},
			{label: 'Willingness to help', icon: 'Handshake', cue: 'willingness'},
		],
	},
	{
		kind: 'grid', from: 42, heading: 'The 8 Skills', cols: 4,
		items: [
			{label: 'Communication', icon: 'MessagesSquare', cue: 'communication'},
			{label: 'Active Listening', icon: 'Ear', cue: 'active listening'},
			{label: 'Computer Literacy', icon: 'Laptop', cue: 'computer literacy'},
			{label: 'Problem Solving', icon: 'Puzzle', cue: 'problem solving'},
			{label: 'Adaptability', icon: 'Shuffle', cue: 'adaptability'},
			{label: 'Teamwork', icon: 'Users', cue: 'teamwork'},
			{label: 'Multitasking', icon: 'Layers', cue: 'multitasking'},
			{label: 'Time Management', icon: 'Clock', cue: 'time management'},
		],
	},
	{
		kind: 'grid', from: 43, heading: 'The 9 Attributes', cols: 3, maxH: 150,
		intro: {term: 'Attribute:', text: 'a personal quality that affects how you behave at work.', line: 43},
		items: [
			{label: 'Patience', icon: 'Hourglass', cue: 'patience'},
			{label: 'Empathy', icon: 'Heart', cue: 'empathy'},
			{label: 'Responsibility', icon: 'ShieldCheck', cue: 'responsibility'},
			{label: 'Respectfulness', icon: 'HeartHandshake', cue: 'respectfulness'},
			{label: 'Self-control', icon: 'Wind', cue: 'selfcontrol'},
			{label: 'Positive Attitude', icon: 'Sun', cue: 'positive attitude'},
			{label: 'Confidence', icon: 'Award', cue: 'confidence'},
			{label: 'Honesty', icon: 'Scale', cue: 'honesty'},
			{label: 'Willingness to Learn', icon: 'GraduationCap', cue: 'willingness to learn'},
		],
	},
	{
		kind: 'versus', from: 45, heading: 'Skills vs. Attributes',
		left: {title: 'Skills', icon: 'Wrench', color: C.blue, cue: 'skills are', big: 'What you can DO', text: 'e.g. communication, typing'},
		right: {title: 'Attributes', icon: 'Heart', color: C.pink, cue: 'attributes are', big: 'How you BEHAVE', text: 'e.g. patience, empathy'},
	},
	{kind: 'title', from: 47, lesson: 'Lesson 5', title: 'Phone Etiquette in Handling Calls', icon: 'Phone', ...ICT},
	{
		kind: 'def', from: 48, term: 'Phone Etiquette', icon: 'PhoneCall', color: C.blue, textLine: 48,
		text: 'The proper, professional way of communicating with customers over the phone.',
		chipTitle: {text: "They can't see you, so these make the impression:", cue: 'the customer cant'},
		chips: [
			{label: 'Your voice', icon: 'Mic', cue: 'voice'},
			{label: 'Your words', icon: 'MessageSquare', cue: 'words'},
			{label: 'Your tone', icon: 'Volume2', cue: 'tone'},
		],
	},
	{kind: 'standards', from: 50, heading: 'Standards of Phone Etiquette'},
	// ===================== H.E. =====================
	{kind: 'title', from: 67, lesson: 'Lesson 1', title: 'Hotel Organizational Structure', icon: 'Hotel', ...HE, part: 'Part 2 · H.E.'},
	{
		kind: 'def', from: 68, term: 'Hotel', icon: 'Hotel', color: C.pink, textLine: 68,
		text: 'A service organization where departments work together to give guests a safe, comfortable stay.',
		chipTitle: {text: 'The organizational structure shows:', cue: 'the organizational'},
		chips: [
			{label: 'Chain of command', icon: 'Network', cue: 'chain of command'},
			{label: 'Responsibilities', icon: 'ClipboardList', cue: 'responsibilities'},
			{label: 'Relationships', icon: 'Users', cue: 'relationships'},
		],
	},
	{
		kind: 'org', from: 70, heading: 'Hotel Departments',
		gm: {cue: 'general manager', duties: 'Runs the hotel · supervises dept. heads · sets policies · monitors finances'},
		depts: [
			{label: 'Front Office', icon: 'ConciergeBell', cue: 'front office', sub: 'Face of the hotel: reservations, check-in, check-out, requests'},
			{label: 'Housekeeping', icon: 'SprayCan', cue: 'housekeeping', sub: 'Cleans rooms & public areas, linens, laundry'},
			{label: 'Food & Beverage', icon: 'Utensils', cue: 'food and beverage', sub: 'Restaurants, bars, room service, menus, banquets'},
			{label: 'Sales & Marketing', icon: 'Megaphone', cue: 'sales and marketing', sub: 'Advertising, promotions, social media, bookings'},
			{label: 'Human Resources', icon: 'Users', cue: 'human resources', sub: 'Hiring, training, records, workplace policies'},
			{label: 'Accounting', icon: 'Calculator', cue: 'accounting', sub: 'Budgets, payroll, payments, financial reports'},
			{label: 'Engineering & Maintenance', icon: 'Wrench', cue: 'engineering', sub: 'Repairs, electrical, plumbing, aircon, prevention'},
			{label: 'Security', icon: 'Shield', cue: 'security monitors', sub: 'Monitors premises, controls access, emergencies'},
		],
	},
	{kind: 'title', from: 80, lesson: 'Lesson 2', title: 'Front Office Functions', icon: 'ConciergeBell', ...HE},
	{
		kind: 'grid', from: 81, heading: '9 Functions of the Front Office', cols: 3, numbered: true,
		items: [
			{label: 'Reservation', icon: 'CalendarCheck', cue: 'reservation registration'},
			{label: 'Registration', icon: 'PenLine', cue: 'registration'},
			{label: 'Guest History', icon: 'History', cue: 'guest history'},
			{label: 'Guest Database', icon: 'Database', cue: 'guest database'},
			{label: 'Updating Room Status', icon: 'BedDouble', cue: 'updating room'},
			{label: 'Telephone', sub: 'incl. wake-up calls', icon: 'Phone', cue: 'telephone'},
			{label: 'Postage & Parcels', icon: 'Package', cue: 'postage'},
			{label: 'Finance & Foreign Exchange', icon: 'Banknote', cue: 'finance'},
			{label: 'Inquiry', icon: 'CircleHelp', cue: 'inquiry'},
		],
	},
	{
		kind: 'diary', from: 82, heading: 'The Hotel Diary (Booking Diary)',
		rows: [
			{field: "Guest's name", value: 'Ana Reyes', cue: 'guests name'},
			{field: 'Date of booking', value: 'Dec 2', cue: 'date of booking'},
			{field: 'Rate', value: 'PHP 3,500', cue: 'rate length'},
			{field: 'Length of stay', value: '2 nights', cue: 'length of stay'},
			{field: 'Type of room', value: 'Deluxe', cue: 'type of room'},
			{field: 'Number of rooms', value: '1', cue: 'number of rooms'},
			{field: 'Number of pax', value: '2', cue: 'number of pax'},
			{field: 'Mode of reservation', value: 'Phone call', cue: 'mode of reservation'},
			{field: 'Special remarks', value: 'Late arrival', cue: 'special remarks'},
		],
	},
	{kind: 'title', from: 85, lesson: 'Lesson 3', title: 'Front Office Personnel & the Guest Cycle', icon: 'Users', ...HE},
	{
		kind: 'grid', from: 86, heading: 'Front Office Personnel', cols: 4, maxH: 240, compact: true,
		items: [
			{label: 'Front Office Manager', sub: 'Leads, hires, trains, budgets', icon: 'Crown', cue: 'front office manager'},
			{label: 'Asst. Front Office Manager', sub: 'Daily operations, complaints', icon: 'UserCog', cue: 'assistant front office'},
			{label: 'Reservation Manager', sub: 'Supervises agents & records', icon: 'CalendarCheck', cue: 'reservation manager'},
			{label: 'Cashier', sub: 'Check-outs & payments', icon: 'Banknote', cue: 'cashier'},
			{label: 'Lobby Manager', sub: 'Runs lobby, works with security', icon: 'Building2', cue: 'lobby manager'},
			{label: 'Receptionist', sub: 'Front Office Assistant: welcomes & registers', icon: 'ConciergeBell', cue: 'front office assistant'},
			{label: 'Telephone Operator', sub: 'Switchboard & wake-up calls', icon: 'PhoneForwarded', cue: 'telephone operator'},
			{label: 'Night Manager', sub: 'Hotel overnight, lost & found', icon: 'Moon', cue: 'night manager'},
			{label: 'Night Clerk', sub: 'Night registration, key control', icon: 'KeyRound', cue: 'night clerk'},
			{label: 'Bell Captain', sub: 'Supervises lobby services', icon: 'BellRing', cue: 'bell captain'},
			{label: 'Page Boy', sub: 'Opens doors, pages guests', icon: 'DoorOpen', cue: 'page boy'},
			{label: 'Bell Boy & Night Porter', sub: 'Luggage, escort to rooms', icon: 'Luggage', cue: 'bell boy'},
		],
	},
	{
		kind: 'grid', from: 98, heading: '6 Attributes of Front Office Staff', cols: 3,
		items: [
			{label: 'Courtesy', icon: 'HeartHandshake', cue: 'courtesy'},
			{label: 'Patience', icon: 'Hourglass', cue: 'patience'},
			{label: 'Positive Attitude', icon: 'Sun', cue: 'positive attitude'},
			{label: 'Neatness & Grooming', icon: 'Shirt', cue: 'neatness'},
			{label: 'Empathy', icon: 'Heart', cue: 'empathy'},
			{label: 'Dependability', icon: 'ShieldCheck', cue: 'dependability'},
		],
	},
	{
		kind: 'cycle', from: 99, heading: 'The Hotel Guest Cycle',
		nodes: [
			{label: 'Pre-arrival', sub: 'Booking made & confirmed', icon: 'CalendarCheck', cue: 'prearrival', line: 100},
			{label: 'Arrival', sub: 'Registration, room assignment, key', icon: 'KeyRound', cue: 'arrival registration', line: 101},
			{label: 'Occupancy', sub: 'The stay: requests & services', icon: 'BedDouble', cue: 'occupancy', line: 102},
			{label: 'Departure', sub: 'Final bill, payment, check-out', icon: 'Luggage', cue: 'departure', line: 103},
		],
	},
	{kind: 'title', from: 104, lesson: 'Lesson 4', title: 'Occupational Safety & Health (OSH)', icon: 'HardHat', ...HE},
	{
		kind: 'def', from: 105, term: 'OSH', icon: 'ShieldCheck', color: C.green, textLine: 105,
		text: 'Rules and practices that protect employees and guests from accidents, injuries and illnesses.',
		chipTitle: {text: 'Why OSH matters:', cue: 'it prevents'},
		chips: [
			{label: 'Prevents accidents', icon: 'TriangleAlert', cue: 'prevents accidents'},
			{label: 'Protects employees & guests', icon: 'Users', cue: 'protects employees'},
			{label: 'Prevents illnesses', icon: 'Thermometer', cue: 'prevents illnesses'},
			{label: 'Improves productivity', icon: 'TrendingUp', cue: 'improves productivity'},
			{label: 'Keeps the hotel clean', icon: 'Sparkles', cue: 'keeps the hotel'},
			{label: 'Legal compliance', icon: 'Scale', cue: 'legal compliance'},
		],
	},
	{
		kind: 'versus', from: 107, heading: 'Hazard vs. Risk',
		left: {title: 'Hazard', icon: 'TriangleAlert', color: C.orange, cue: 'a hazard', text: 'Anything that can cause injury, illness or damage.', textLine: 107, big: 'Can it harm?'},
		right: {title: 'Risk', icon: 'Dices', color: C.lilac, cue: 'risk is', text: 'The possibility that the harm will happen.', textLine: 108, big: 'Will it happen?'},
	},
	{
		kind: 'columns', from: 109, heading: 'The 5 Hazards', itemSize: 31,
		cols: [
			{title: 'Physical', icon: 'Zap', color: C.yellow, cue: 'physical', items: [
				{label: 'Wet floors', cue: 'wet floors'}, {label: 'Noise', cue: 'noise'}, {label: 'Hot surfaces', cue: 'hot surfaces'}, {label: 'Poor lighting', cue: 'poor lighting'}, {label: 'Electricity', cue: 'electricity'}, {label: 'Falling objects', cue: 'falling objects'},
			]},
			{title: 'Chemical', icon: 'FlaskConical', color: C.blue, cue: 'chemical', items: [
				{label: 'Bleach', cue: 'bleach'}, {label: 'Disinfectants', cue: 'disinfectants'}, {label: 'Toilet cleaners', cue: 'toilet cleaners'}, {label: 'Glass cleaners', cue: 'glass cleaners'}, {label: 'Detergents', cue: 'detergents'},
			]},
			{title: 'Biological', icon: 'Bug', color: C.green, cue: 'biological', items: [
				{label: 'Contaminated food', cue: 'contaminated food'}, {label: 'Bodily fluids', cue: 'bodily fluids'}, {label: 'Used needles', cue: 'used needles'}, {label: 'Bacteria', cue: 'bacteria'}, {label: 'Viruses', cue: 'viruses'}, {label: 'Mold', cue: 'mold'},
			]},
			{title: 'Ergonomic', icon: 'Weight', color: C.orange, cue: 'ergonomic', items: [
				{label: 'Lifting luggage', cue: 'lifting luggage'}, {label: 'Laundry bags', cue: 'carrying laundry'}, {label: 'Pushing carts', cue: 'pushing carts'}, {label: 'Bending', cue: 'bending'}, {label: 'Standing long', cue: 'standing'},
			]},
			{title: 'Psychosocial', icon: 'Brain', color: C.pink, cue: 'psychosocial', items: [
				{label: 'Heavy workload', cue: 'heavy workload'}, {label: 'Long hours', cue: 'long hours'}, {label: 'Bullying', cue: 'bullying'}, {label: 'Harassment', cue: 'harassment'}, {label: 'Difficult guests', cue: 'stress from'},
			]},
		],
	},
	{
		kind: 'grid', from: 115, heading: 'PPE: Personal Protective Equipment', cols: 4, maxH: 230,
		intro: {term: 'PPE:', text: 'gear worn to protect workers from hazards.', line: 115, icon: 'HardHat'},
		items: [
			{label: 'Apron', icon: 'Shirt', cue: 'apron'},
			{label: 'Face Mask', icon: 'VenetianMask', cue: 'face mask'},
			{label: 'Gloves', icon: 'Hand', cue: 'gloves'},
			{label: 'Hair Net', icon: 'Grid3x3', cue: 'hair net'},
			{label: 'Safety Goggles', icon: 'Glasses', cue: 'safety goggles'},
			{label: 'Earplugs & Earmuffs', icon: 'Headphones', cue: 'earplugs'},
			{label: 'Hard Hats', icon: 'HardHat', cue: 'hard hats'},
		],
	},
	{kind: 'title', from: 116, lesson: 'Lesson 5', title: 'Hotel Reservations & Processes', icon: 'CalendarCheck', ...HE},
	{
		kind: 'versus', from: 117, heading: 'Types of Reservations',
		intro: {term: 'Reservation:', text: 'booking a room in advance.', line: 117},
		left: {title: 'Guaranteed', icon: 'Lock', color: C.green, cue: 'guaranteed reservation', text: 'Secured by:', items: [
			{label: 'Credit card', icon: 'CreditCard', cue: 'credit card'},
			{label: 'Advance payment', icon: 'Banknote', cue: 'advance payment'},
			{label: 'Travel agency', icon: 'Plane', cue: 'travel agency'},
			{label: 'Company guarantee', icon: 'Building2', cue: 'company guarantee'},
		]},
		right: {title: 'Non-guaranteed', icon: 'Clock', color: C.orange, cue: 'nonguaranteed', text: 'Not secured, so the room is held only until the cut-off time.', textLine: 119, big: 'Cut-off time'},
	},
	{
		kind: 'grid', from: 120, heading: '4 Reservation Systems', cols: 4, maxH: 420,
		items: [
			{label: 'Manual', sub: 'Forms, logbooks, charts', icon: 'NotebookPen', cue: 'manual'},
			{label: 'Computerized', sub: 'Computers & hotel software', icon: 'Monitor', cue: 'computerized'},
			{label: 'CRS', sub: 'Central Reservation System', icon: 'Server', cue: 'central reservation'},
			{label: 'GDS', sub: 'Global Distribution System: links travel agencies, hotels, airlines, car rentals', icon: 'Globe', cue: 'global distribution'},
		],
	},
	{
		kind: 'versus', from: 121, heading: 'Sources of Reservations',
		left: {title: 'Direct', icon: 'ArrowRight', color: C.blue, cue: 'direct booking', diagram: ['User', 'Guest', 'Hotel', 'Hotel'], text: 'Booking with the hotel itself.'},
		right: {title: 'Indirect', icon: 'Waypoints', color: C.pink, cue: 'indirect', diagram: ['User', 'Guest', 'Plane', 'Third party'], text: 'Booking through a third party.'},
	},
	{
		kind: 'steps', from: 122, heading: '10 Steps of a Reservation',
		items: [
			{label: 'Receive the inquiry', icon: 'PhoneIncoming', cue: 'receive the inquiry'},
			{label: 'Greet the guest', icon: 'Hand', cue: 'greet the guest'},
			{label: 'Identify needs', icon: 'Search', cue: 'identify their needs'},
			{label: 'Check availability', icon: 'CalendarSearch', cue: 'check availability'},
			{label: 'Offer rooms & rates', icon: 'BedDouble', cue: 'offer rooms'},
			{label: 'Collect guest info', icon: 'ClipboardList', cue: 'collect guest'},
			{label: 'Confirm details', icon: 'ListChecks', cue: 'confirm the details'},
			{label: 'Secure it', icon: 'Lock', cue: 'secure the reservation'},
			{label: 'Record it', icon: 'NotebookPen', cue: 'record it'},
			{label: 'Send confirmation', icon: 'Send', cue: 'send the confirmation'},
		],
	},
	{
		kind: 'columns', from: 123, heading: 'Denying a Reservation', itemSize: 46,
		cols: [
			{title: 'Why it happens', icon: 'CircleX', color: C.red, cue: 'a reservation may', items: [
				{label: 'No availability', cue: 'no availability'}, {label: 'Fully booked hotel', cue: 'fully booked'}, {label: 'Invalid payment', cue: 'invalid payment'}, {label: 'Unmet requirements', cue: 'unmet requirements'}, {label: 'Operational problems', cue: 'operational problems'},
			]},
			{title: 'How to handle it', icon: 'HeartHandshake', color: C.green, cue: 'apologize', items: [
				{label: 'Apologize', cue: 'apologize'}, {label: 'Explain politely', cue: 'explain politely'}, {label: "Don't argue", cue: 'dont argue'}, {label: 'Offer alternatives', cue: 'offer alternatives'},
			]},
		],
	},
	{
		kind: 'versus', from: 125, heading: 'Types of Cancellation',
		left: {title: 'Guest-initiated', icon: 'User', color: C.blue, cue: 'guestinitiated', big: 'The guest cancels', text: 'e.g. the trip was postponed'},
		right: {title: 'Hotel-initiated', icon: 'Hotel', color: C.pink, cue: 'hotelinitiated', big: 'The hotel must cancel', text: 'e.g. emergencies or unmet requirements'},
	},
	{
		kind: 'outro', from: 126,
		recap: [
			{label: 'Jargon & Computer Skills', color: C.blue, icon: 'MessagesSquare'},
			{label: 'Inbound vs. Outbound', color: C.blue, icon: 'ArrowRightLeft'},
			{label: 'Duties, Skills & Attributes', color: C.blue, icon: 'UserCheck'},
			{label: 'Phone Etiquette', color: C.blue, icon: 'Phone'},
			{label: 'Hotel Structure', color: C.pink, icon: 'Hotel'},
			{label: 'Front Office Functions', color: C.pink, icon: 'ConciergeBell'},
			{label: 'Personnel & Guest Cycle', color: C.pink, icon: 'Users'},
			{label: 'OSH & PPE', color: C.pink, icon: 'HardHat'},
			{label: 'Reservations', color: C.pink, icon: 'CalendarCheck'},
		],
	},
];
