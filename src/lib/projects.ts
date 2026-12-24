import threePane from '../assets/content/ux/omnifocus/ipad-projects-dashboard-preview.webp';
import graffle from '../assets/content/ux/omnigraffle/optimized/editorial/omnigraffle-laptop-transparent.webp';
import focus from '../assets/content/ux/omnifocus/optimized/omnifocus-3-ipad-large.webp';
import navigation from '../assets/redesign/accessibility-navigation/accessibility-navigation-hero-isometric.svg';
import enterprise from '../assets/redesign/enterprise-compliance/enterprise-compliance-hero-workspace.svg';
import degree from '../assets/redesign/mobile-degree/degree-platform-hero-screens.svg';

export const projects = [
  { slug: 'omnifocus-ipad-three-pane', title: 'OmniFocus Three-Pane Layout', description: 'Designing a flexible interaction framework that lets people navigate, manage tasks, and edit details without losing sight of their work, across changing screen sizes and multitasking configurations.', image: threePane, alt: 'OmniFocus with navigation, the task outline, and the action inspector visible side by side.', context: 'The Omni Group · iPad', cardContext: 'Product design · iPad', conceptual: false },
  { slug: 'omnigraffle-7', title: 'OmniGraffle 7', description: 'Leading a 10-month effort to modernize a professional diagramming and illustration application, introducing artboards, more efficient editing tools, and a redesigned onboarding experience.', image: graffle, alt: 'OmniGraffle on Mac with a diagram, outline navigation and inspector.', context: 'The Omni Group · Mac and iOS', cardContext: 'Product design · Mac and iOS', conceptual: false },
  { slug: 'omnifocus-3', title: 'OmniFocus 3', description: 'Leading an eight-month effort to evolve an established productivity application across Mac, iPhone, and iPad, giving people greater control over how they organize and manage their work.', image: focus, alt: 'OmniFocus 3 on iPad with navigation, tagged tasks and an action inspector.', context: 'The Omni Group · Mac, iPhone and iPad', cardContext: 'Product design · Mac, iPhone and iPad', conceptual: false },
  { slug: 'indoor-nav', title: 'Accessibility Navigation Platform', description: 'Rethinking the mapping and editing experience behind an indoor navigation system designed for blind and low-vision people.', image: navigation, alt: 'Conceptual illustration connecting indoor mapping with accessible navigation.', context: 'Product design · Web', conceptual: true },
  { slug: 'enterprise-systems', title: 'Enterprise Compliance Platform', description: 'Bringing fragmented compliance workflows into a shared workspace, reducing compliance ticket completion time by 18% during early testing.', image: enterprise, alt: 'Conceptual illustration of a shared compliance workspace.', context: 'Product design · Web', conceptual: true },
  { slug: 'mobile-degree', title: 'Mobile-First Degree Platform', description: "Designing a mobile learning experience for working adults pursuing an accredited bachelor's degree, connecting coursework, assessments, grading, and academic progress.", image: degree, alt: 'Conceptual illustration of connected learning, assessment and academic progress.', context: 'Product design · Mobile', conceptual: true },
];
export const projectHref = (slug: string) => `/the-work/ux/${slug}`;

export const caseDetails: Record<string, {
  subtitle: string;
  metadata: { label: string; value: string }[];
  impacts: { value: string; label: string }[];
  impactNote?: string;
  impactAttribution?: string;
  composition?: 'editorial';
  metadataGroups?: { label: string; items: { label: string; value: string }[] }[];
  resultGroups?: { title: string; compare?: boolean; items: { value: number; unit: string; label: string; tone?: 'ink' | 'accent' }[] }[];
}> = {
  'omnifocus-ipad-three-pane': {
    composition: 'editorial',
    metadataGroups: [
      { label: 'Individual contribution', items: [
        { label: 'Role', value: 'Product designer' },
        { label: 'Contribution', value: 'Layout concept, research, interaction design, UI design, collaborative prototyping' },
      ] },
      { label: 'Product context', items: [
        { label: 'Product', value: 'OmniFocus 3 for iOS, The Omni Group' },
        { label: 'Platform', value: 'iPad' },
      ] },
    ],
    impactAttribution: 'OmniFocus 3 for iOS release performance.',
    resultGroups: [
      { title: 'Daily active users', items: [{ value: 17, unit: '%', label: 'Increase in daily active users' }] },
      { title: 'App Store performance', items: [{ value: 6, unit: ' weeks', label: 'As a top-25 grossing app on the App Store' }] },
    ],
    subtitle: 'A flexible workspace for managing complex tasks on the iPad.',
    metadata: [{ label: 'Role', value: 'Product designer' }, { label: 'Contribution', value: 'Layout concept, research, interaction design, UI design, collaborative prototyping' }, { label: 'Product', value: 'OmniFocus 3 for iOS, The Omni Group' }],
    impacts: [{ value: '+17%', label: 'Increase in daily active users' }, { value: '6 weeks', label: 'As a top-25 grossing app on the App Store' }],
    impactNote: 'These figures reflect the broader OmniFocus 3 for iOS release, which included the three-pane layout alongside other improvements.',
  },
  'omnigraffle-7': {
    composition: 'editorial',
    metadataGroups: [
      { label: 'Individual contribution', items: [
        { label: 'Role', value: 'Design lead' },
        { label: 'Contribution', value: 'Product direction, research and design leadership, interaction design and onboarding video development' },
        { label: 'Team', value: 'UX designers, UI designers, and researchers' },
      ] },
      { label: 'Product context', items: [
        { label: 'Product', value: 'OmniGraffle 7, The Omni Group' },
        { label: 'Scope', value: 'Entire application release' },
        { label: 'Duration', value: '10 months' },
      ] },
    ],
    resultGroups: [
      { title: 'Download-to-trial conversion', compare: true, items: [
        { value: 23, unit: '%', label: 'Mac App Store', tone: 'ink' },
        { value: 16, unit: '%', label: 'Direct downloads' },
      ] },
      { title: 'Mac App Store performance', items: [{ value: 7, unit: ' weeks', label: 'Among the top-10 grossing apps on the Mac App Store' }] },
    ],
    subtitle: 'Leading the design of a major release of a professional diagramming and illustration application.',
    metadata: [{ label: 'Role', value: 'Design lead' }, { label: 'Scope', value: 'Entire application release · 10 months' }, { label: 'Contribution', value: 'Product direction, research and design leadership, interaction design and onboarding video development' }],
    impacts: [{ value: '+23%', label: 'Increase in Mac App Store download-to-trial conversion' }, { value: '+16%', label: 'Increase in direct download-to-trial conversion' }, { value: '7 weeks', label: 'Among the top-10 grossing apps on the Mac App Store' }],
    impactNote: 'Conversion results followed the onboarding improvements. App Store performance reflects the release overall. Sales exceeded OmniGraffle 6 during the comparable three-month period.',
  },
  'omnifocus-3': {
    composition: 'editorial',
    metadataGroups: [
      { label: 'Individual contribution', items: [
        { label: 'Role', value: 'Design lead' },
        { label: 'Contribution', value: 'Research planning, design strategy, design operations, UX and UI direction and team leadership' },
        { label: 'Team', value: 'Five UX designers, UI designers, and researchers' },
      ] },
      { label: 'Product context', items: [
        { label: 'Product', value: 'OmniFocus 3, The Omni Group' },
        { label: 'Scope', value: 'Entire application release across Mac, iPhone, and iPad' },
        { label: 'Duration', value: '8 months' },
      ] },
    ],
    subtitle: 'Leading the design and evolution of an established productivity application across Mac, iPhone, and iPad.',
    metadata: [{ label: 'Role', value: 'Design lead · five-person design and research team' }, { label: 'Scope', value: 'Entire application release · 8 months' }, { label: 'Contribution', value: 'Research planning, design strategy, design operations, UX and UI direction and team leadership' }],
    impacts: [{ value: '+12%', label: 'Increase in daily active users on Mac' }, { value: '+17%', label: 'Increase in daily active users on iOS' }, { value: '6 weeks', label: 'As a top-25 grossing app on the iOS App Store' }],
    impactNote: 'These outcomes reflect the full OmniFocus 3 release across platforms, rather than an individual feature in isolation.',
  },
  'indoor-nav': {
    composition: 'editorial',
    impactAttribution: '',
    metadataGroups: [
      { label: 'Individual contribution', items: [
        { label: 'Role', value: 'Product design lead' },
        { label: 'Contribution', value: 'Product design, UX design, strategy, research and low-fidelity prototyping' },
      ] },
      { label: 'Product context', items: [
        { label: 'Scope', value: 'Web-based mapping and configuration experience' },
        { label: 'Platform', value: 'Web' },
      ] },
    ],
    subtitle: 'Designing a mapping workspace for an accessible indoor navigation system.',
    metadata: [{ label: 'Role', value: 'Product design lead' }, { label: 'Scope', value: 'Web-based mapping and configuration experience' }, { label: 'Contribution', value: 'Product design, UX design, strategy, research and low-fidelity prototyping' }],
    impacts: [{ value: 'Mapping workspace', label: 'Defined an interaction model for creating, navigating and editing building maps' }, { value: 'Low-fidelity exploration', label: 'Resolved interaction questions with engineering before detailed design' }],
    impactNote: 'Development was later paused due to funding. Feedback reflects internal evaluation and limited access to representative users; broader release outcomes are unavailable.',
  },
  'enterprise-systems': {
    composition: 'editorial',
    impactAttribution: '',
    metadataGroups: [
      { label: 'Individual contribution', items: [
        { label: 'Role', value: 'Product design lead' },
        { label: 'Contribution', value: 'Product strategy, research direction, interaction concept, design coordination and cross-functional collaboration' },
      ] },
      { label: 'Product context', items: [
        { label: 'Scope', value: 'Shared compliance intake and report management workspace' },
        { label: 'Platform', value: 'Web' },
      ] },
    ],
    resultGroups: [{ title: 'Early testing', items: [{ value: 18, unit: '%', label: 'Reduction in compliance ticket completion time during early testing' }] }],
    subtitle: 'Simplifying complex regulatory workflows across a large transportation company.',
    metadata: [{ label: 'Role', value: 'Product design lead' }, { label: 'Scope', value: 'Shared compliance intake and report management workspace' }, { label: 'Contribution', value: 'Product strategy, research direction, interaction concept, design coordination and cross-functional collaboration' }],
    impacts: [{ value: '18% reduction', label: 'In compliance ticket completion time during early testing' }, { value: '4–5 applications', label: 'Staff regularly moved between to process reports' }, { value: '20+ actions', label: 'In one observed report-processing workflow' }],
  },
  'mobile-degree': {
    composition: 'editorial',
    impactAttribution: '',
    metadataGroups: [
      { label: 'Individual contribution', items: [
        { label: 'Role', value: 'Product design lead' },
        { label: 'Contribution', value: 'Interaction and information architecture, assessment modeling, prototyping and mobile UI design' },
      ] },
      { label: 'Product context', items: [
        { label: 'Scope', value: 'Mobile-first learning and assessment platform' },
        { label: 'Platform', value: 'Mobile' },
      ] },
    ],
    subtitle: "Designing a mobile learning experience that supports the academic requirements of an accredited bachelor's degree.",
    metadata: [{ label: 'Role', value: 'Product design lead' }, { label: 'Scope', value: 'Mobile-first learning and assessment platform' }, { label: 'Contribution', value: 'Interaction and information architecture, assessment modeling, prototyping and mobile UI design' }],
    impacts: [{ value: 'Connected learning', label: 'Brought content, assessment, grading and progression into a mobile experience' }, { value: 'Private beta', label: 'Early student feedback informed further refinement after my involvement concluded' }],
    impactNote: 'My involvement ended before broader launch outcomes were available.',
  },
};
