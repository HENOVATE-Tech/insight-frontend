import React from 'react';
import {
    Shield, Users, Briefcase, Mail, Globe, FileText, Lock,
    CheckCircle, Award, Target, Zap, Heart, Code, Server,
    Database, Activity, Brain, TrendingUp, Building2
} from 'lucide-react';

export type ContentPageType =
    | 'about' | 'careers' | 'contact' | 'partners'
    | 'privacy' | 'terms' | 'cookies' | 'intelligence-engine'
    | 'integrations' | 'security-features';

interface ContentPageProps {
    type: ContentPageType;
    onBack: () => void;
}

export const ContentPage: React.FC<ContentPageProps> = ({ type, onBack }) => {

    const renderContent = () => {
        switch (type) {
            case 'about':
                return (
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-16">
                            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">About Henovate Insight</h1>
                            <p className="text-xl text-slate-600">Building the future of financial intelligence</p>
                        </div>

                        <div className="prose prose-lg max-w-none">
                            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 mb-8">
                                <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
                                    <Target className="w-8 h-8 text-primary-600" />
                                    Our Mission
                                </h2>
                                <p className="text-slate-600 leading-relaxed">
                                    Henovate Insight empowers governments and financial institutions with AI-driven transaction intelligence.
                                    We transform complex financial data into clear, actionable insights that help detect fraud, ensure compliance,
                                    and protect the integrity of financial systems worldwide.
                                </p>
                            </div>

                            <div className="grid md:grid-cols-3 gap-6 mb-12">
                                <div className="bg-primary-50 rounded-xl p-6 border border-primary-100">
                                    <Award className="w-12 h-12 text-primary-600 mb-4" />
                                    <h3 className="font-bold text-slate-900 mb-2">Industry Leading</h3>
                                    <p className="text-sm text-slate-600">Trusted by central banks and government agencies across 12 countries</p>
                                </div>
                                <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-100">
                                    <Shield className="w-12 h-12 text-emerald-600 mb-4" />
                                    <h3 className="font-bold text-slate-900 mb-2">Bank-Grade Security</h3>
                                    <p className="text-sm text-slate-600">SOC2 Type II certified with end-to-end encryption</p>
                                </div>
                                <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
                                    <Brain className="w-12 h-12 text-blue-600 mb-4" />
                                    <h3 className="font-bold text-slate-900 mb-2">AI-Powered</h3>
                                    <p className="text-sm text-slate-600">Advanced machine learning models with 94.2% accuracy</p>
                                </div>
                            </div>

                            <div className="bg-slate-50 rounded-2xl p-8 border border-slate-200">
                                <h2 className="text-2xl font-bold text-slate-900 mb-6">Our Story</h2>
                                <p className="text-slate-600 mb-4">
                                    Founded in 2020, Henovate Insight was born from a simple observation: financial institutions were drowning
                                    in data but starving for insights. Traditional monitoring systems generated thousands of false positives,
                                    while sophisticated fraud schemes slipped through undetected.
                                </p>
                                <p className="text-slate-600 mb-4">
                                    Our founders, veterans of both fintech and government regulatory bodies, assembled a team of data scientists,
                                    financial crime experts, and engineers to build something different: a system that doesn't just flag anomalies,
                                    but explains them in plain language.
                                </p>
                                <p className="text-slate-600">
                                    Today, we process over 2 billion transactions annually, helping our clients detect fraud, ensure compliance,
                                    and make data-driven decisions with confidence.
                                </p>
                            </div>
                        </div>
                    </div>
                );

            case 'careers':
                return (
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-16">
                            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">Join Our Team</h1>
                            <p className="text-xl text-slate-600">Help us build the future of financial intelligence</p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-8 mb-12">
                            <div className="bg-gradient-to-br from-primary-50 to-white rounded-2xl p-8 border border-primary-100">
                                <Heart className="w-12 h-12 text-primary-600 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-3">Why Henovate?</h3>
                                <ul className="space-y-3">
                                    <li className="flex items-start gap-3">
                                        <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5" />
                                        <span className="text-slate-600">Work on technology that protects billions in transactions</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5" />
                                        <span className="text-slate-600">Competitive salary + equity in a fast-growing company</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5" />
                                        <span className="text-slate-600">Remote-first culture with flexible working hours</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5" />
                                        <span className="text-slate-600">Comprehensive health benefits and 401(k) matching</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl p-8 border border-blue-100">
                                <Users className="w-12 h-12 text-blue-600 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-3">Our Culture</h3>
                                <p className="text-slate-600 mb-4">
                                    We're a diverse team of 48 people across 6 departments, united by a passion for solving complex problems.
                                    We value curiosity, collaboration, and continuous learning.
                                </p>
                                <p className="text-slate-600">
                                    Whether you're a data scientist, engineer, or product designer, you'll have the autonomy to make an impact
                                    from day one.
                                </p>
                            </div>
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold text-slate-900 mb-8">Open Positions</h2>
                            <div className="space-y-4">
                                {[
                                    { title: 'Senior ML Engineer', dept: 'Engineering', location: 'Remote', type: 'Full-time' },
                                    { title: 'Product Designer', dept: 'Design', location: 'Remote', type: 'Full-time' },
                                    { title: 'Financial Crime Analyst', dept: 'Intelligence', location: 'Hybrid', type: 'Full-time' },
                                    { title: 'DevOps Engineer', dept: 'Infrastructure', location: 'Remote', type: 'Full-time' },
                                    { title: 'Customer Success Manager', dept: 'Customer Success', location: 'Remote', type: 'Full-time' },
                                ].map((job, i) => (
                                    <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 hover:border-primary-300 hover:shadow-md transition-all cursor-pointer">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="text-lg font-bold text-slate-900 mb-2">{job.title}</h3>
                                                <div className="flex gap-4 text-sm text-slate-500">
                                                    <span className="flex items-center gap-1">
                                                        <Briefcase className="w-4 h-4" /> {job.dept}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Globe className="w-4 h-4" /> {job.location}
                                                    </span>
                                                    <span>{job.type}</span>
                                                </div>
                                            </div>
                                            <button className="px-4 py-2 bg-primary-900 text-white rounded-lg hover:bg-primary-800 transition-colors">
                                                Apply
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case 'contact':
                return (
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-16">
                            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">Get In Touch</h1>
                            <p className="text-xl text-slate-600">We'd love to hear from you</p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-8">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 mb-6">Contact Information</h2>
                                <div className="space-y-6">
                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-primary-100 rounded-lg">
                                            <Mail className="w-6 h-6 text-primary-600" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900 mb-1">Email</h3>
                                            <p className="text-slate-600">contact@henovate.io</p>
                                            <p className="text-sm text-slate-500">We'll respond within 24 hours</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-blue-100 rounded-lg">
                                            <Building2 className="w-6 h-6 text-blue-600" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900 mb-1">Headquarters</h3>
                                            <p className="text-slate-600">100 Financial District</p>
                                            <p className="text-slate-600">San Francisco, CA 94111</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-emerald-100 rounded-lg">
                                            <Globe className="w-6 h-6 text-emerald-600" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900 mb-1">Global Offices</h3>
                                            <p className="text-slate-600">London • Singapore • Dubai</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 p-6 bg-slate-50 rounded-xl border border-slate-200">
                                    <h3 className="font-bold text-slate-900 mb-3">Sales Inquiries</h3>
                                    <p className="text-slate-600 mb-3">Interested in Henovate for your organization?</p>
                                    <button className="w-full py-3 bg-primary-900 text-white rounded-lg hover:bg-primary-800 transition-colors">
                                        Schedule a Demo
                                    </button>
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
                                <h2 className="text-2xl font-bold text-slate-900 mb-6">Send us a message</h2>
                                <form className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Name</label>
                                        <input type="text" className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="John Doe" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                                        <input type="email" className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="john@company.com" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Company</label>
                                        <input type="text" className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="Your Company" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Message</label>
                                        <textarea rows={4} className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="Tell us about your needs..."></textarea>
                                    </div>
                                    <button type="submit" className="w-full py-3 bg-primary-900 text-white font-medium rounded-lg hover:bg-primary-800 transition-colors">
                                        Send Message
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                );

            case 'partners':
                return (
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-16">
                            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">Partner Ecosystem</h1>
                            <p className="text-xl text-slate-600">Seamless integrations with leading platforms</p>
                        </div>

                        <div className="grid md:grid-cols-4 gap-6 mb-12">
                            {[
                                { name: 'Oracle', category: 'ERP', status: 'Active', connections: '142' },
                                { name: 'SAP', category: 'ERP', status: 'Active', connections: '98' },
                                { name: 'Salesforce', category: 'CRM', status: 'Active', connections: '76' },
                                { name: 'Snowflake', category: 'Data', status: 'Active', connections: '124' },
                                { name: 'AWS', category: 'Cloud', status: 'Active', connections: '210' },
                                { name: 'Azure', category: 'Cloud', status: 'Active', connections: '156' },
                                { name: 'Stripe', category: 'Payments', status: 'Active', connections: '89' },
                                { name: 'Plaid', category: 'Banking', status: 'Active', connections: '67' },
                            ].map((partner, i) => (
                                <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 hover:border-primary-300 hover:shadow-lg transition-all">
                                    <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mb-4">
                                        <Server className="w-6 h-6 text-slate-600" />
                                    </div>
                                    <h3 className="font-bold text-slate-900 mb-1">{partner.name}</h3>
                                    <p className="text-sm text-slate-500 mb-3">{partner.category}</p>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full font-medium">{partner.status}</span>
                                        <span className="text-slate-400">{partner.connections} clients</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="bg-gradient-to-r from-primary-900 to-primary-700 rounded-2xl p-12 text-center text-white">
                            <h2 className="text-3xl font-bold mb-4">Become a Partner</h2>
                            <p className="text-primary-100 mb-8 max-w-2xl mx-auto">
                                Join our partner network and help organizations worldwide leverage financial intelligence
                            </p>
                            <button className="px-8 py-4 bg-white text-primary-900 font-bold rounded-lg hover:bg-primary-50 transition-colors">
                                Apply Now
                            </button>
                        </div>
                    </div>
                );

            case 'privacy':
                return (
                    <div className="max-w-4xl mx-auto prose prose-lg">
                        <h1 className="text-4xl font-bold text-slate-900 mb-4">Privacy Policy</h1>
                        <p className="text-slate-500 mb-8">Last updated: December 16, 2024</p>

                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
                            <p className="text-blue-900 font-medium">
                                At Henovate Insight, we take your privacy seriously. This policy explains how we collect, use, and protect your data.
                            </p>
                        </div>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">1. Information We Collect</h2>
                        <p className="text-slate-600">We collect information that you provide directly to us, including:</p>
                        <ul className="text-slate-600">
                            <li>Account information (name, email, company)</li>
                            <li>Transaction data processed through our platform</li>
                            <li>Usage data and analytics</li>
                            <li>Communication preferences</li>
                        </ul>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">2. How We Use Your Information</h2>
                        <p className="text-slate-600">We use the information we collect to:</p>
                        <ul className="text-slate-600">
                            <li>Provide and improve our services</li>
                            <li>Detect and prevent fraud</li>
                            <li>Communicate with you about our services</li>
                            <li>Comply with legal obligations</li>
                        </ul>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">3. Data Security</h2>
                        <p className="text-slate-600">
                            We implement industry-leading security measures including end-to-end encryption, SOC2 Type II certification,
                            and regular security audits to protect your data.
                        </p>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">4. Data Retention</h2>
                        <p className="text-slate-600">
                            We retain your data for as long as necessary to provide our services and comply with legal obligations.
                            Enterprise clients can configure custom retention policies.
                        </p>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">5. Your Rights</h2>
                        <p className="text-slate-600">You have the right to:</p>
                        <ul className="text-slate-600">
                            <li>Access your personal data</li>
                            <li>Request data deletion</li>
                            <li>Opt-out of marketing communications</li>
                            <li>Export your data</li>
                        </ul>

                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mt-8">
                            <h3 className="font-bold text-slate-900 mb-2">Questions about privacy?</h3>
                            <p className="text-slate-600 mb-4">Contact our Data Protection Officer at privacy@henovate.io</p>
                            <button className="px-6 py-3 bg-primary-900 text-white rounded-lg hover:bg-primary-800 transition-colors">
                                Contact DPO
                            </button>
                        </div>
                    </div>
                );

            case 'terms':
                return (
                    <div className="max-w-4xl mx-auto prose prose-lg">
                        <h1 className="text-4xl font-bold text-slate-900 mb-4">Terms of Service</h1>
                        <p className="text-slate-500 mb-8">Last updated: December 16, 2024</p>

                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-8">
                            <p className="text-amber-900 font-medium">
                                Please read these terms carefully before using Henovate Insight services.
                            </p>
                        </div>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">1. Acceptance of Terms</h2>
                        <p className="text-slate-600">
                            By accessing or using Henovate Insight, you agree to be bound by these Terms of Service and all applicable laws and regulations.
                        </p>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">2. Service Description</h2>
                        <p className="text-slate-600">
                            Henovate Insight provides financial intelligence and transaction monitoring services. We reserve the right to modify,
                            suspend, or discontinue any part of the service at any time.
                        </p>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">3. User Responsibilities</h2>
                        <p className="text-slate-600">You agree to:</p>
                        <ul className="text-slate-600">
                            <li>Provide accurate and complete information</li>
                            <li>Maintain the security of your account</li>
                            <li>Comply with all applicable laws and regulations</li>
                            <li>Not misuse or abuse the service</li>
                        </ul>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">4. Intellectual Property</h2>
                        <p className="text-slate-600">
                            All content, features, and functionality of Henovate Insight are owned by us and protected by international copyright,
                            trademark, and other intellectual property laws.
                        </p>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">5. Limitation of Liability</h2>
                        <p className="text-slate-600">
                            Henovate Insight shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting
                            from your use of the service.
                        </p>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">6. Termination</h2>
                        <p className="text-slate-600">
                            We may terminate or suspend your access to the service immediately, without prior notice, for any breach of these Terms.
                        </p>
                    </div>
                );

            case 'cookies':
                return (
                    <div className="max-w-4xl mx-auto prose prose-lg">
                        <h1 className="text-4xl font-bold text-slate-900 mb-4">Cookie Policy</h1>
                        <p className="text-slate-500 mb-8">Last updated: December 16, 2024</p>

                        <div className="bg-purple-50 border border-purple-200 rounded-xl p-6 mb-8">
                            <p className="text-purple-900 font-medium">
                                This policy explains how we use cookies and similar technologies.
                            </p>
                        </div>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">What Are Cookies?</h2>
                        <p className="text-slate-600">
                            Cookies are small text files stored on your device when you visit our website. They help us provide a better experience
                            and understand how you use our service.
                        </p>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">Types of Cookies We Use</h2>

                        <div className="grid gap-4 not-prose">
                            <div className="bg-white rounded-xl p-6 border border-slate-200">
                                <h3 className="font-bold text-slate-900 mb-2">Essential Cookies</h3>
                                <p className="text-slate-600 text-sm">Required for the website to function properly. Cannot be disabled.</p>
                            </div>
                            <div className="bg-white rounded-xl p-6 border border-slate-200">
                                <h3 className="font-bold text-slate-900 mb-2">Analytics Cookies</h3>
                                <p className="text-slate-600 text-sm">Help us understand how visitors interact with our website.</p>
                            </div>
                            <div className="bg-white rounded-xl p-6 border border-slate-200">
                                <h3 className="font-bold text-slate-900 mb-2">Functional Cookies</h3>
                                <p className="text-slate-600 text-sm">Remember your preferences and settings.</p>
                            </div>
                        </div>

                        <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">Managing Cookies</h2>
                        <p className="text-slate-600">
                            You can control and manage cookies through your browser settings. Note that disabling cookies may affect the functionality
                            of our website.
                        </p>

                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mt-8 not-prose">
                            <h3 className="font-bold text-slate-900 mb-4">Cookie Preferences</h3>
                            <div className="space-y-3">
                                <label className="flex items-center gap-3">
                                    <input type="checkbox" checked disabled className="rounded" />
                                    <span className="text-slate-600">Essential Cookies (Required)</span>
                                </label>
                                <label className="flex items-center gap-3">
                                    <input type="checkbox" defaultChecked className="rounded text-primary-600" />
                                    <span className="text-slate-600">Analytics Cookies</span>
                                </label>
                                <label className="flex items-center gap-3">
                                    <input type="checkbox" defaultChecked className="rounded text-primary-600" />
                                    <span className="text-slate-600">Functional Cookies</span>
                                </label>
                            </div>
                            <button className="mt-4 px-6 py-3 bg-primary-900 text-white rounded-lg hover:bg-primary-800 transition-colors">
                                Save Preferences
                            </button>
                        </div>
                    </div>
                );

            case 'intelligence-engine':
                return (
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-16">
                            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">Intelligence Engine</h1>
                            <p className="text-xl text-slate-600">Powered by advanced machine learning and AI</p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8 mb-12">
                            <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl p-8 border border-blue-100">
                                <Brain className="w-12 h-12 text-blue-600 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-3">Machine Learning</h3>
                                <p className="text-slate-600 mb-4">
                                    Our ML models analyze billions of transactions to detect patterns invisible to traditional rule-based systems.
                                </p>
                                <ul className="space-y-2 text-sm text-slate-600">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        94.2% detection accuracy
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        0.04% false positive rate
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        Real-time processing
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-gradient-to-br from-purple-50 to-white rounded-2xl p-8 border border-purple-100">
                                <Activity className="w-12 h-12 text-purple-600 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-3">Behavioral Analysis</h3>
                                <p className="text-slate-600 mb-4">
                                    Build dynamic profiles for every entity, learning normal patterns and flagging deviations.
                                </p>
                                <ul className="space-y-2 text-sm text-slate-600">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        14,582 entity profiles
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        30-90 day learning window
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        Adaptive baselines
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-gradient-to-br from-emerald-50 to-white rounded-2xl p-8 border border-emerald-100">
                                <Zap className="w-12 h-12 text-emerald-600 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-3">Explainable AI</h3>
                                <p className="text-slate-600 mb-4">
                                    Every alert comes with a plain-language explanation of why it was flagged.
                                </p>
                                <ul className="space-y-2 text-sm text-slate-600">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        Natural language insights
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        Confidence scoring
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        Audit-ready reports
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="bg-slate-900 rounded-2xl p-12 text-white">
                            <h2 className="text-3xl font-bold mb-8 text-center">Detection Capabilities</h2>
                            <div className="grid md:grid-cols-2 gap-6">
                                {[
                                    'Transaction Structuring',
                                    'Velocity Anomalies',
                                    'New Beneficiary Risks',
                                    'Cross-Border Screening',
                                    'Rapid Fund Movement',
                                    'Unusual Patterns',
                                    'Sanction List Matching',
                                    'PEP Identification'
                                ].map((capability, i) => (
                                    <div key={i} className="flex items-center gap-3 p-4 bg-slate-800 rounded-lg">
                                        <CheckCircle className="w-5 h-5 text-emerald-400" />
                                        <span>{capability}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case 'integrations':
                return (
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-16">
                            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">Integrations</h1>
                            <p className="text-xl text-slate-600">Connect with your existing systems in minutes</p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8 mb-12">
                            <div className="bg-white rounded-2xl p-8 border border-slate-200 hover:shadow-xl transition-all">
                                <Database className="w-12 h-12 text-blue-600 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-3">Data Sources</h3>
                                <p className="text-slate-600 mb-4">Connect to any data source via API, SFTP, or direct database access.</p>
                                <ul className="space-y-2 text-sm text-slate-600">
                                    <li>• REST APIs</li>
                                    <li>• SFTP/FTP</li>
                                    <li>• Direct DB connections</li>
                                    <li>• File uploads (CSV, JSON, XML)</li>
                                </ul>
                            </div>

                            <div className="bg-white rounded-2xl p-8 border border-slate-200 hover:shadow-xl transition-all">
                                <Server className="w-12 h-12 text-purple-600 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-3">Cloud Platforms</h3>
                                <p className="text-slate-600 mb-4">Deploy on your preferred cloud infrastructure.</p>
                                <ul className="space-y-2 text-sm text-slate-600">
                                    <li>• AWS</li>
                                    <li>• Microsoft Azure</li>
                                    <li>• Google Cloud</li>
                                    <li>• On-premise options</li>
                                </ul>
                            </div>

                            <div className="bg-white rounded-2xl p-8 border border-slate-200 hover:shadow-xl transition-all">
                                <Code className="w-12 h-12 text-emerald-600 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-3">Developer Tools</h3>
                                <p className="text-slate-600 mb-4">Build custom integrations with our comprehensive API.</p>
                                <ul className="space-y-2 text-sm text-slate-600">
                                    <li>• RESTful API</li>
                                    <li>• WebSocket support</li>
                                    <li>• SDKs (Python, Node.js)</li>
                                    <li>• Webhooks</li>
                                </ul>
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-12 text-white text-center">
                            <h2 className="text-3xl font-bold mb-4">Need a Custom Integration?</h2>
                            <p className="text-slate-300 mb-8 max-w-2xl mx-auto">
                                Our team can build custom connectors for your specific systems and workflows.
                            </p>
                            <button className="px-8 py-4 bg-white text-slate-900 font-bold rounded-lg hover:bg-slate-100 transition-colors">
                                Contact Integration Team
                            </button>
                        </div>
                    </div>
                );

            case 'security-features':
                return (
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-16">
                            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">Security Features</h1>
                            <p className="text-xl text-slate-600">Enterprise-grade security built into every layer</p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-8 mb-12">
                            <div className="bg-gradient-to-br from-red-50 to-white rounded-2xl p-8 border border-red-100">
                                <Lock className="w-12 h-12 text-red-600 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-3">Encryption</h3>
                                <p className="text-slate-600 mb-4">End-to-end encryption for data in transit and at rest.</p>
                                <ul className="space-y-2 text-sm text-slate-600">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        TLS 1.3 for all connections
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        AES-256 encryption at rest
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        Key rotation every 90 days
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl p-8 border border-blue-100">
                                <Shield className="w-12 h-12 text-blue-600 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-3">Access Control</h3>
                                <p className="text-slate-600 mb-4">Granular role-based access control (RBAC).</p>
                                <ul className="space-y-2 text-sm text-slate-600">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        Multi-factor authentication
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        SSO/SAML support
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        IP whitelisting
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-gradient-to-br from-purple-50 to-white rounded-2xl p-8 border border-purple-100">
                                <FileText className="w-12 h-12 text-purple-600 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-3">Audit Logging</h3>
                                <p className="text-slate-600 mb-4">Complete audit trail of all system activities.</p>
                                <ul className="space-y-2 text-sm text-slate-600">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        Immutable log storage
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        Real-time monitoring
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        Forensic analysis tools
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-gradient-to-br from-emerald-50 to-white rounded-2xl p-8 border border-emerald-100">
                                <Award className="w-12 h-12 text-emerald-600 mb-4" />
                                <h3 className="text-xl font-bold text-slate-900 mb-3">Compliance</h3>
                                <p className="text-slate-600 mb-4">Certified and compliant with global standards.</p>
                                <ul className="space-y-2 text-sm text-slate-600">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        SOC 2 Type II
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        GDPR compliant
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        ISO 27001 certified
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="bg-slate-900 rounded-2xl p-12 text-white text-center">
                            <h2 className="text-3xl font-bold mb-4">Security First, Always</h2>
                            <p className="text-slate-300 mb-8 max-w-2xl mx-auto">
                                Our security team conducts regular penetration testing and security audits to ensure your data is protected.
                            </p>
                            <button className="px-8 py-4 bg-white text-slate-900 font-bold rounded-lg hover:bg-slate-100 transition-colors">
                                View Security Documentation
                            </button>
                        </div>
                    </div>
                );

            default:
                return <div>Content not found</div>;
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <button
                    onClick={onBack}
                    className="mb-8 flex items-center gap-2 text-slate-600 hover:text-primary-700 transition-colors"
                >
                    ← Back to Home
                </button>

                {renderContent()}
            </div>
        </div>
    );
};
