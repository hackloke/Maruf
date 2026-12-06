import { OptionLetter } from './examQuestions';

export interface QuestionTranslationEn {
  prompt: string;
  options: Record<OptionLetter, string>;
}

export const EXAM_TRANSLATIONS_EN: Record<number, QuestionTranslationEn> = {
  // Section 1: WordPress Fundamentals (1 - 10)
  1: {
    prompt: 'What is the primary purpose of WordPress?',
    options: {
      A: 'Building and managing websites',
      B: 'Editing videos',
      C: 'Managing internet networks',
      D: 'Designing computer hardware components',
    },
  },
  2: {
    prompt: 'What does the abbreviation CMS stand for?',
    options: {
      A: 'Computer Management System',
      B: 'Creative Marketing Software',
      C: 'Content Management System',
      D: 'Content Monitoring Service',
    },
  },
  3: {
    prompt: 'What is the function of a Theme in WordPress?',
    options: {
      A: 'Registering a domain',
      B: 'Controlling the appearance and layout of the website',
      C: 'Increasing hosting storage space',
      D: 'Creating email accounts',
    },
  },
  4: {
    prompt: 'What is used to add new features or functionality to a WordPress website?',
    options: {
      A: 'Domain',
      B: 'Browser',
      C: 'Hosting',
      D: 'Plugin',
    },
  },
  5: {
    prompt: 'What is the difference between a Page and a Post in WordPress?',
    options: {
      A: 'Pages are mostly for static content, while Posts are for regularly published articles and updates',
      B: 'Pages are for images only and Posts are for text only',
      C: 'Posts cannot be edited',
      D: 'There is no difference at all',
    },
  },
  6: {
    prompt: 'What is the common URL path used to access the WordPress admin panel?',
    options: {
      A: '/wp-design',
      B: '/wp-host',
      C: '/wp-admin',
      D: '/wp-website',
    },
  },
  7: {
    prompt: 'Which of the following is an example of a CMS?',
    options: {
      A: 'VLC',
      B: 'WordPress',
      C: 'Calculator',
      D: 'Photoshop',
    },
  },
  8: {
    prompt: 'What is meant by the Dashboard in WordPress?',
    options: {
      A: 'The website address',
      B: 'The theme name',
      C: 'Image storage space',
      D: 'The control panel for managing the website',
    },
  },
  9: {
    prompt: 'Why should WordPress be updated regularly?',
    options: {
      A: 'To improve security, fix bugs, and get new features',
      B: 'To change the domain automatically',
      C: 'To delete all pages',
      D: 'To shut down the website',
    },
  },
  10: {
    prompt: 'What is the function of the Media Library in WordPress?',
    options: {
      A: 'Managing visitors',
      B: 'Managing domains',
      C: 'Managing images, files, and media',
      D: 'Managing hosting accounts',
    },
  },

  // Section 2: Elementor & Page Design (11 - 20)
  11: {
    prompt: 'What is Elementor?',
    options: {
      A: 'A domain registration company',
      B: 'A visual page builder tool for WordPress websites',
      C: 'An internet browser',
      D: 'An antivirus program',
    },
  },
  12: {
    prompt: 'What is the core feature of the Elementor interface?',
    options: {
      A: 'File Transfer',
      B: 'Domain Registration',
      C: 'Database Management',
      D: 'Drag and Drop',
    },
  },
  13: {
    prompt: 'What is meant by Responsive Design?',
    options: {
      A: 'A design that adapts to different screen sizes',
      B: 'A design that works on only one device',
      C: 'A design without images',
      D: 'A design that does not require testing',
    },
  },
  14: {
    prompt: 'What is the function of a Container in Elementor?',
    options: {
      A: 'Purchasing hosting',
      B: 'Registering a domain',
      C: 'Grouping and organizing elements within a layout',
      D: 'Sending email messages',
    },
  },
  15: {
    prompt: 'What is the difference between Padding and Margin?',
    options: {
      A: 'Both are used to change text color',
      B: 'Padding is internal spacing and Margin is external spacing',
      C: 'Padding is external spacing and Margin is internal spacing',
      D: 'Both are used to add images',
    },
  },
  16: {
    prompt: 'What is the benefit of Global Colors and Global Fonts?',
    options: {
      A: 'Increasing internet speed',
      B: 'Registering a domain',
      C: 'Creating a database',
      D: 'Maintaining consistent colors and fonts across the website',
    },
  },
  17: {
    prompt: 'What is the function of Navigator in Elementor?',
    options: {
      A: 'Displaying the structure of elements and making them easy to select',
      B: 'Managing hosting',
      C: 'Buying widgets',
      D: 'Changing DNS settings',
    },
  },
  18: {
    prompt: 'What is meant by a Template in Elementor?',
    options: {
      A: 'An email address',
      B: 'A type of hosting',
      C: 'A ready-made design that can be reused',
      D: 'A database name',
    },
  },
  19: {
    prompt: 'Why do we use Preview in Elementor?',
    options: {
      A: 'To delete all widgets',
      B: 'To review how the page looks before publishing it',
      C: 'To change the hosting name',
      D: 'To disable WordPress',
    },
  },
  20: {
    prompt: 'How can you test an Elementor design on mobile?',
    options: {
      A: 'Relying on desktop view only',
      B: 'Deleting the mobile version',
      C: 'Shutting down the website',
      D: 'Using mobile preview and testing the site on a real device if possible',
    },
  },

  // Section 3: Domain & DNS (21 - 30)
  21: {
    prompt: 'What is a Domain Name?',
    options: {
      A: 'A human-readable address people use to access a website',
      B: 'A design file',
      C: 'Storage space',
      D: 'An image editing tool',
    },
  },
  22: {
    prompt: 'Which of the following is a Domain Extension?',
    options: {
      A: 'www',
      B: 'https',
      C: '.com',
      D: 'index',
    },
  },
  23: {
    prompt: 'What does DNS stand for?',
    options: {
      A: 'Digital Network Software',
      B: 'Domain Name System',
      C: 'Data Name Storage',
      D: 'Domain Navigation Service',
    },
  },
  24: {
    prompt: 'What is the primary function of DNS?',
    options: {
      A: 'Designing the website logo',
      B: 'Writing articles',
      C: 'Compressing images',
      D: 'Connecting a domain name to the appropriate server or service',
    },
  },
  25: {
    prompt: 'What may happen if a Domain expires and is not renewed?',
    options: {
      A: 'Access to the website via that domain may stop working',
      B: 'Website speed increases automatically',
      C: 'The website design changes',
      D: 'The domain turns into hosting',
    },
  },
  26: {
    prompt: 'What is the best practice when choosing a Domain?',
    options: {
      A: 'Making it long and complicated',
      B: 'Including many symbols',
      C: 'Making it short, memorable, and relevant to the brand',
      D: 'Making it difficult to pronounce',
    },
  },
  27: {
    prompt: 'Which Domain Extension is commonly associated with non-profit organizations?',
    options: {
      A: '.com',
      B: '.org',
      C: '.jpg',
      D: '.mp3',
    },
  },
  28: {
    prompt: 'Which Domain Extension is commonly associated with educational institutions in some countries?',
    options: {
      A: '.net',
      B: '.com',
      C: '.org',
      D: '.edu',
    },
  },
  29: {
    prompt: 'What is meant by a Subdomain?',
    options: {
      A: 'A sub-part of a main domain, such as blog.example.com',
      B: 'A backup copy of hosting',
      C: 'A type of image',
      D: 'A WordPress theme',
    },
  },
  30: {
    prompt: 'Who is typically responsible for registering a Domain for a user?',
    options: {
      A: 'Web browser',
      B: 'Text editor',
      C: 'Domain Registrar',
      D: 'Photo software',
    },
  },

  // Section 4: Web Hosting & cPanel (31 - 40)
  31: {
    prompt: 'What is Web Hosting?',
    options: {
      A: 'The name of a WordPress theme',
      B: 'A service that stores website files and makes them accessible online',
      C: 'A domain extension',
      D: 'A drawing program',
    },
  },
  32: {
    prompt: 'What is the common use of cPanel?',
    options: {
      A: 'Designing logos',
      B: 'Writing articles',
      C: 'Managing social media accounts',
      D: 'Managing a hosting account, its files, and its databases',
    },
  },
  33: {
    prompt: 'What is meant by Shared Hosting?',
    options: {
      A: 'Multiple websites sharing the resources of a single server',
      B: 'A dedicated server exclusively for one website always',
      C: 'Hosting without a server',
      D: 'A lifetime free domain',
    },
  },
  34: {
    prompt: 'What is the primary function of an SSL Certificate?',
    options: {
      A: 'Changing the page design',
      B: 'Registering a domain',
      C: 'Encrypting the connection between the website and the visitor',
      D: 'Increasing the number of widgets',
    },
  },
  35: {
    prompt: 'Why do we need a website Backup?',
    options: {
      A: 'To automatically increase the number of visitors',
      B: 'To restore files and data when a problem occurs',
      C: 'To change the website name',
      D: 'To remove passwords',
    },
  },
  36: {
    prompt: 'What is meant by Storage in a Hosting plan?',
    options: {
      A: 'Number of domains only',
      B: 'Theme color',
      C: 'Number of widgets',
      D: 'The available space for storing website files and data',
    },
  },
  37: {
    prompt: 'What is meant by Bandwidth in Hosting?',
    options: {
      A: 'The amount of data that can be transferred over a given period',
      B: 'The number of website pages',
      C: 'The size of the logo',
      D: 'The number of passwords',
    },
  },
  38: {
    prompt: 'What is the function of File Manager in cPanel?',
    options: {
      A: 'Creating a landing page',
      B: 'Purchasing a domain',
      C: 'Managing website files and folders',
      D: 'Changing website colors',
    },
  },
  39: {
    prompt: 'What is the common use of phpMyAdmin?',
    options: {
      A: 'Designing images',
      B: 'Managing MySQL or MariaDB databases',
      C: 'Creating videos',
      D: 'Managing email on mobile phones only',
    },
  },
  40: {
    prompt: 'What is meant by Uptime?',
    options: {
      A: 'Article writing speed',
      B: 'Number of images',
      C: 'Theme validity period',
      D: 'The percentage of time a website or server is available and online',
    },
  },

  // Section 5: Elementor Widgets (41 - 50)
  41: {
    prompt: 'What is meant by a Widget in Elementor?',
    options: {
      A: 'An element that adds content or functionality to a page',
      B: 'A hosting plan',
      C: 'A type of domain',
      D: 'A security certificate',
    },
  },
  42: {
    prompt: 'Which Widget is used to add a heading/title to a page?',
    options: {
      A: 'Spacer',
      B: 'Divider',
      C: 'Heading',
      D: 'Icon',
    },
  },
  43: {
    prompt: 'Which Widget is used to add a paragraph of text?',
    options: {
      A: 'Image Carousel',
      B: 'Text Editor',
      C: 'Google Maps',
      D: 'Spacer',
    },
  },
  44: {
    prompt: 'Which Widget is used to add a single image?',
    options: {
      A: 'Accordion',
      B: 'Counter',
      C: 'Menu Anchor',
      D: 'Image',
    },
  },
  45: {
    prompt: 'Which Widget is suitable for displaying multiple images in a slideshow?',
    options: {
      A: 'Image Carousel',
      B: 'Heading',
      C: 'Spacer',
      D: 'Text Editor',
    },
  },
  46: {
    prompt: 'Which Widget is suitable for displaying expandable/collapsible FAQs?',
    options: {
      A: 'Image',
      B: 'Divider',
      C: 'Accordion',
      D: 'Icon',
    },
  },
  47: {
    prompt: 'Which Widget is used to create a clickable button?',
    options: {
      A: 'Spacer',
      B: 'Button',
      C: 'Heading',
      D: 'Divider',
    },
  },
  48: {
    prompt: 'Which Widget is used to add an icon?',
    options: {
      A: 'Text Editor',
      B: 'Video',
      C: 'Form',
      D: 'Icon',
    },
  },
  49: {
    prompt: 'What is the primary function of the Form Widget?',
    options: {
      A: 'Collecting visitor-submitted data such as name and email',
      B: 'Changing the domain',
      C: 'Increasing hosting storage',
      D: 'Deleting the page',
    },
  },
  50: {
    prompt: 'Which Widget is suitable for showing a business location on a map?',
    options: {
      A: 'Spacer',
      B: 'Heading',
      C: 'Google Maps',
      D: 'Divider',
    },
  },

  // Section 6: Landing Page & User Experience (51 - 60)
  51: {
    prompt: 'What is the primary goal of a Landing Page?',
    options: {
      A: 'Displaying hosting files',
      B: 'Guiding visitors toward a specific action such as signing up or purchasing',
      C: 'Managing DNS',
      D: 'Replacing the domain',
    },
  },
  52: {
    prompt: 'What does the abbreviation CTA stand for?',
    options: {
      A: 'Computer Theme Application',
      B: 'Content Transfer Address',
      C: 'Customer Text Area',
      D: 'Call To Action',
    },
  },
  53: {
    prompt: 'Which example is a clear CTA?',
    options: {
      A: 'Register Now',
      B: 'Welcome only',
      C: 'An image without a link',
      D: 'Text unrelated to the goal',
    },
  },
  54: {
    prompt: 'Which element should quickly communicate the topic of the page to a visitor?',
    options: {
      A: 'A list of hosting files',
      B: 'A DNS code',
      C: 'A clear main headline',
      D: 'The database name',
    },
  },
  55: {
    prompt: 'Why do we include contact information on a Landing Page?',
    options: {
      A: 'To change the domain',
      B: 'To make it easy for visitors to contact the business',
      C: 'Only to increase the number of widgets',
      D: 'To hide the identity of the business',
    },
  },
  56: {
    prompt: 'What is the benefit of Social Proof on a Landing Page?',
    options: {
      A: 'Hiding services',
      B: 'Slowing down the website',
      C: 'Replacing the CTA',
      D: 'Building trust through customer reviews and testimonials',
    },
  },
  57: {
    prompt: 'What makes a contact form effective?',
    options: {
      A: 'Asking only for necessary information clearly',
      B: 'Asking for as much data as possible without reason',
      C: 'Hiding the submit button',
      D: 'Using unclear fields',
    },
  },
  58: {
    prompt: 'Why should a CTA be prominent?',
    options: {
      A: 'So it replaces all page content',
      B: 'To hide the headline',
      C: 'So visitors easily know what action to take next',
      D: 'To slow down page loading',
    },
  },
  59: {
    prompt: 'What is meant by User Experience (UX)?',
    options: {
      A: 'A type of domain',
      B: 'The user’s overall experience while interacting with the website',
      C: 'A hosting plan',
      D: 'The name of a widget',
    },
  },
  60: {
    prompt: 'What is meant by User Interface (UI)?',
    options: {
      A: 'The website database',
      B: 'The hosting company name',
      C: 'A backup copy',
      D: 'The visual and interactive elements that users interact with',
    },
  },

  // Section 7: Vibe Coding & AI Website Builders (61 - 70)
  61: {
    prompt: 'What is meant by Vibe Coding?',
    options: {
      A: 'Building or modifying software using natural language instructions with AI assistance',
      B: 'Registering a domain manually',
      C: 'Designing images only',
      D: 'Managing email',
    },
  },
  62: {
    prompt: 'Which of the following tools can assist with Vibe Coding?',
    options: {
      A: 'VLC Media Player',
      B: 'Windows Calculator',
      C: 'ChatGPT / Gemini',
      D: 'Adobe Lightroom',
    },
  },
  63: {
    prompt: 'Which Prompt is the clearest for building a website?',
    options: {
      A: 'Make something nice',
      B: 'Create a responsive fashion store website with a homepage, product gallery, contact form, and specific colors',
      C: 'Build anything',
      D: 'Design a website somehow',
    },
  },
  64: {
    prompt: 'What is meant by a Prompt in AI tools?',
    options: {
      A: 'A domain name',
      B: 'A hosting file',
      C: 'A type of widget',
      D: 'The instructions or description the user provides to the tool',
    },
  },
  65: {
    prompt: 'Why should a Prompt be specific?',
    options: {
      A: 'To get a result closer to the requirements',
      B: 'To prevent AI from understanding what is needed',
      C: 'To eliminate the need for testing',
      D: 'To change the domain automatically',
    },
  },
  66: {
    prompt: 'What is meant by an AI Website Builder?',
    options: {
      A: 'A type of SSL certificate',
      B: 'A DNS control panel',
      C: 'A tool that uses AI to help create a website',
      D: 'An email-only service',
    },
  },
  67: {
    prompt: 'Which of the following is an example of an AI Website Builder?',
    options: {
      A: 'VLC',
      B: 'Wix AI',
      C: 'Notepad',
      D: 'Calculator',
    },
  },
  68: {
    prompt: 'What should be done before publishing code generated by AI?',
    options: {
      A: 'Assuming the code is always correct',
      B: 'Deleting all website files',
      C: 'Publishing it without testing',
      D: 'Reviewing and testing it, and verifying security and responsiveness',
    },
  },
  69: {
    prompt: 'Can AI-generated code contain bugs or errors?',
    options: {
      A: 'Yes, which is why it must be reviewed and tested',
      B: 'No, it is always correct',
      C: 'Only if the website is blue',
      D: 'No AI-generated code can ever run',
    },
  },
  70: {
    prompt: 'What is the best way to improve an AI output if it does not match requirements?',
    options: {
      A: 'Only renaming the domain',
      B: 'Shutting down hosting',
      C: 'Providing precise feedback and requesting specific adjustments',
      D: 'Deleting the browser',
    },
  },

  // Section 8: Website Design & SEO (71 - 80)
  71: {
    prompt: 'What does SEO mean?',
    options: {
      A: 'Managing a hosting account',
      B: 'Improving website visibility in search engine results',
      C: 'Registering a domain',
      D: 'Designing icons',
    },
  },
  72: {
    prompt: 'What is the purpose of a Title Tag?',
    options: {
      A: 'Increasing hosting storage',
      B: 'Changing DNS',
      C: 'Adding a widget',
      D: 'Helping search engines and visitors understand the topic of a page',
    },
  },
  73: {
    prompt: 'What is the benefit of Alt Text for an image?',
    options: {
      A: 'Describing the image for search engines and accessibility technologies',
      B: 'Changing the domain size',
      C: 'Hiding the image from everyone',
      D: 'Adding a password',
    },
  },
  74: {
    prompt: 'Why should images be compressed before uploading them to a website?',
    options: {
      A: 'To increase the page size',
      B: 'To change the domain extension',
      C: 'To reduce file sizes and improve loading speed',
      D: 'To disable backups',
    },
  },
  75: {
    prompt: 'What is meant by Cache?',
    options: {
      A: 'A type of domain',
      B: 'Temporary storage of certain data to speed up website loading',
      C: 'The name of a theme',
      D: 'A contact form',
    },
  },
  76: {
    prompt: 'Which of the following can cause a slow website?',
    options: {
      A: 'A short headline',
      B: 'Using a clear CTA',
      C: 'Having a contact page',
      D: 'Very large images, too many plugins, or limited hosting',
    },
  },
  77: {
    prompt: 'Why do we use strong passwords?',
    options: {
      A: 'To reduce the risk of unauthorized access',
      B: 'To speed up images',
      C: 'To improve website colors',
      D: 'To increase the number of pages',
    },
  },
  78: {
    prompt: 'What is the best practice when installing a Plugin?',
    options: {
      A: 'Installing every available plugin',
      B: 'Using unknown plugins',
      C: 'Choosing a trusted, updated, and necessary plugin for the site',
      D: 'Ignoring compatibility and updates',
    },
  },
  79: {
    prompt: 'Why should Plugins and Themes be updated?',
    options: {
      A: 'To change the domain',
      B: 'To improve security, compatibility, and fix bugs',
      C: 'To delete content automatically',
      D: 'To shut down the site',
    },
  },
  80: {
    prompt: 'Why should a website be tested on different browsers?',
    options: {
      A: 'To change the company name',
      B: 'To increase disk space',
      C: 'To register a new domain',
      D: 'To ensure the website works properly for all users',
    },
  },

  // Section 9: Website Management (81 - 90)
  81: {
    prompt: 'A client wants a new website for their business. What is the best first step?',
    options: {
      A: 'Understanding the client’s goals, target audience, content, and required features',
      B: 'Buying any theme immediately',
      C: 'Publishing a blank page',
      D: 'Picking colors without asking the client',
    },
  },
  82: {
    prompt: 'After purchasing a Domain and Hosting, what is the logical next step for a new WordPress website?',
    options: {
      A: 'Deleting the hosting account',
      B: 'Canceling DNS',
      C: 'Connecting the domain to hosting, then installing WordPress and configuring the site',
      D: 'Creating a post before setting up the site',
    },
  },
  83: {
    prompt: 'If a website looks good on desktop but is messy on mobile, what should be reviewed?',
    options: {
      A: 'Only the domain name',
      B: 'Responsive settings, sizes, spacing, and element layout',
      C: 'The hosting password',
      D: 'The number of blog posts',
    },
  },
  84: {
    prompt: 'If contact form messages are not arriving, what should be checked?',
    options: {
      A: 'The logo color',
      B: 'The image file extension',
      C: 'Only the theme name',
      D: 'The form settings, email address, and mail delivery method',
    },
  },
  85: {
    prompt: 'If a website displays a security warning when opened, what should be checked?',
    options: {
      A: 'SSL setup, HTTPS certificate, and domain settings',
      B: 'Number of widgets',
      C: 'CTA button color',
      D: 'Headline size',
    },
  },
  86: {
    prompt: 'If a client asks to change button colors across all pages of the website, what can help?',
    options: {
      A: 'Changing DNS',
      B: 'Re-buying the domain',
      C: 'Using Global Styles',
      D: 'Deleting the Media Library',
    },
  },
  87: {
    prompt: 'If you want to create a Services page, About Us page, and Contact page, which WordPress item do you usually use?',
    options: {
      A: 'Comments',
      B: 'Pages',
      C: 'Plugins',
      D: 'Updates',
    },
  },
  88: {
    prompt: 'If you want to publish articles and news regularly, which content type is usually most suitable?',
    options: {
      A: 'Domains',
      B: 'Widgets',
      C: 'Backups',
      D: 'Posts',
    },
  },
  89: {
    prompt: 'If a page contains a lot of unbroken text, what is the best improvement?',
    options: {
      A: 'Using subheadings, short paragraphs, and clear spacing',
      B: 'Shrinking the text until it is hard to read',
      C: 'Removing all headings',
      D: 'Adding unrelated links',
    },
  },
  90: {
    prompt: 'What is the appropriate step after finishing a website design and before handing it over to the client?',
    options: {
      A: 'Hiding the website from the client',
      B: 'Deleting the backup',
      C: 'Testing links, forms, responsiveness, performance, and content',
      D: 'Disabling SSL',
    },
  },

  // Section 10: Practical Scenarios & Comprehensive Review (91 - 100)
  91: {
    prompt: 'If hosting storage is full, what is the appropriate first action?',
    options: {
      A: 'Buying additional widgets',
      B: 'Reviewing files, backups, and storage usage',
      C: 'Changing the website color',
      D: 'Canceling the domain',
    },
  },
  92: {
    prompt: 'If you discover that a Plugin causes a conflict after updating it, what should you do?',
    options: {
      A: 'Ignore the issue',
      B: 'Delete the database',
      C: 'Share login credentials',
      D: 'Identify the conflict and safely disable the plugin or restore a backup and check alternatives',
    },
  },
  93: {
    prompt: 'What is the best way to protect website login credentials?',
    options: {
      A: 'Using strong passwords and sharing them only with authorized people securely',
      B: 'Writing them on a public page',
      C: 'Using one simple password for everyone',
      D: 'Posting them in comments',
    },
  },
  94: {
    prompt: 'What makes a website professional besides visual appeal?',
    options: {
      A: 'Lots of visual effects only',
      B: 'Using as many colors as possible',
      C: 'Content clarity, usability, performance, security, and working features',
      D: 'Having many images without a purpose',
    },
  },
  95: {
    prompt: 'What is the function of a Contact Page?',
    options: {
      A: 'Displaying website passwords',
      B: 'Providing information and ways to contact the business',
      C: 'Managing DNS',
      D: 'Deleting pages',
    },
  },
  96: {
    prompt: 'What should typically be included in a website Footer?',
    options: {
      A: 'Administrator passwords',
      B: 'Hosting login credentials',
      C: 'Database files',
      D: 'Essential information, important links, and copyright notice',
    },
  },
  97: {
    prompt: 'What is the benefit of Google Analytics or similar analytics tools?',
    options: {
      A: 'Understanding traffic, user behavior, and website performance',
      B: 'Registering a domain',
      C: 'Changing the theme automatically',
      D: 'Creating an SSL certificate',
    },
  },
  98: {
    prompt: 'If a client asks to add an appointment booking feature to their website, what is the most suitable solution?',
    options: {
      A: 'Adding a background image only',
      B: 'Using a Divider only',
      C: 'Adding an appropriate booking form or scheduling system',
      D: 'Changing the domain extension',
    },
  },
  99: {
    prompt: 'If a website contains links that do not work, what term is used to describe these links?',
    options: {
      A: 'Global Styles',
      B: 'Broken Links',
      C: 'Responsive Design',
      D: 'Social Proof',
    },
  },
  100: {
    prompt: 'What is the most important thing to do after publishing a website?',
    options: {
      A: 'Never opening the website again',
      B: 'Deleting all plugins',
      C: 'Canceling hosting',
      D: 'Monitoring the site, testing its features, updating its content, and keeping it secure regularly',
    },
  },
};
