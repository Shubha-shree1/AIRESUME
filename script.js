// =====================================================
// AI Resume Analyzer - JavaScript Logic
// =====================================================

// Global Variables
let uploadedResume = '';
let resumeScore = 0;

// =====================================================
// Initialize App
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    setupDragAndDrop();
    setupFileInput();
});

// =====================================================
// Drag and Drop Functionality
// =====================================================

function setupDragAndDrop() {
    const dropZone = document.getElementById('dropZone');

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });

    // Highlight drop area when item is dragged over it
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });

    // Handle dropped files
    dropZone.addEventListener('drop', handleDrop, false);
    dropZone.addEventListener('click', () => document.getElementById('fileInput').click());
}

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

function highlight(e) {
    document.getElementById('dropZone').classList.add('drag-over');
}

function unhighlight(e) {
    document.getElementById('dropZone').classList.remove('drag-over');
}

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    processFiles(files);
}

// =====================================================
// File Input Setup
// =====================================================

function setupFileInput() {
    const fileInput = document.getElementById('fileInput');
    fileInput.addEventListener('change', function() {
        processFiles(this.files);
    });
}

function processFiles(files) {
    // Validate file
    if (files.length === 0) return;

    const file = files[0];
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];

    if (!validTypes.includes(file.type)) {
        alert('Please upload a PDF or DOCX file');
        return;
    }

    // Show file info
    document.getElementById('fileName').textContent = file.name;
    document.getElementById('fileInfo').style.display = 'block';
    document.getElementById('analyzeBtn').disabled = false;

    // Read file (mock implementation for demo)
    const reader = new FileReader();
    reader.onload = function(e) {
        // For this demo, we'll use mock data since actual PDF/DOCX parsing requires libraries
        // In production, you'd use libraries like pdf.js or mammoth.js
        uploadedResume = generateMockResume(file.name);
    };
    reader.readAsArrayBuffer(file);
}

// Mock Resume Data Generator
function generateMockResume(fileName) {
    // This simulates resume extraction. In production, use pdf.js or mammoth.js
    return `
        JOHN DOE
        Email: john@example.com | Phone: (555) 123-4567
        
        PROFESSIONAL SUMMARY
        Experienced Full Stack Software Engineer with 6 years of development expertise in modern web technologies.
        Proficient in JavaScript, React, Node.js, and cloud platforms. Passionate about building scalable applications.
        
        SKILLS
        Programming Languages: JavaScript, Python, TypeScript, SQL
        Frontend: React.js, Vue.js, HTML5, CSS3, Tailwind CSS
        Backend: Node.js, Express, RESTful APIs, GraphQL
        Databases: PostgreSQL, MongoDB, Firebase
        Tools & Platforms: Docker, Git, AWS, CI/CD pipelines, Webpack
        
        EXPERIENCE
        Senior Software Engineer | TechCorp Inc. (2021 - Present)
        - Led development of customer dashboard using React and Node.js
        - Implemented Docker containerization reducing deployment time by 40%
        - Designed and maintained RESTful APIs serving 10k+ daily users
        
        Software Engineer | StartupXYZ (2019 - 2021)
        - Built responsive user interfaces using Vue.js and React
        - Developed backend services using Node.js and Express
        - Collaborated with cross-functional teams in Agile environment
        
        EDUCATION
        Bachelor of Science in Computer Science
        State University (2018)
        
        CERTIFICATIONS
        AWS Certified Solutions Architect
    `;
}

function clearFile() {
    document.getElementById('fileInput').value = '';
    uploadedResume = '';
    document.getElementById('fileInfo').style.display = 'none';
    document.getElementById('analyzeBtn').disabled = true;
    document.getElementById('resultsSection').style.display = 'none';
}

// =====================================================
// Resume Analysis
// =====================================================

async function analyzeResume() {
    if (!uploadedResume) {
        alert('Please upload a resume first');
        return;
    }

    const jobDescription = document.getElementById('jobDescription').value;
    if (!jobDescription.trim()) {
        alert('Please enter a job description');
        return;
    }

    // Show progress container
    document.getElementById('progressContainer').style.display = 'block';
    document.getElementById('resultsSection').style.display = 'none';

    // Simulate analysis progress
    await simulateProgress(100);

    // Perform analysis
    const analysisResults = performAnalysis(uploadedResume, jobDescription);

    // Display results
    displayResults(analysisResults);

    // Hide progress container
    document.getElementById('progressContainer').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'block';

    // Scroll to results
    setTimeout(() => {
        document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
    }, 300);
}

// Progress bar animation
function simulateProgress(duration) {
    return new Promise(resolve => {
        const progressFill = document.getElementById('analysisProgress');
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 30;
            if (progress > 90) progress = 90;
            progressFill.style.width = progress + '%';

            if (progress >= 90) {
                clearInterval(interval);
                progressFill.style.width = '100%';
                setTimeout(resolve, 300);
            }
        }, 300);
    });
}

// =====================================================
// Core Analysis Logic
// =====================================================

function performAnalysis(resume, jobDescription) {
    // Extract keywords from job description
    const requiredKeywords = extractKeywords(jobDescription);
    
    // Extract resume content
    const resumeText = resume.toLowerCase();
    
    // Analyze different aspects
    const skillsScore = analyzeSkills(resume, jobDescription);
    const keywordsScore = analyzeKeywords(resumeText, requiredKeywords);
    const formattingScore = analyzeFormatting(resume);
    const completenessScore = analyzeCompleteness(resume);
    
    // Calculate overall score (weighted average)
    const overallScore = Math.round(
        (skillsScore * 0.35) +
        (keywordsScore * 0.25) +
        (formattingScore * 0.20) +
        (completenessScore * 0.20)
    );

    // Generate feedback
    const feedback = generateFeedback(resume, jobDescription, requiredKeywords, resumeText);
    
    // Generate suggestions
    const suggestions = generateSuggestions(skillsScore, keywordsScore, formattingScore, completenessScore, feedback);

    return {
        overallScore,
        skillsScore,
        keywordsScore,
        formattingScore,
        completenessScore,
        feedback,
        suggestions,
        requiredKeywords,
        foundKeywords: feedback.foundKeywords,
        missingKeywords: feedback.missingKeywords
    };
}

// Extract keywords from job description
function extractKeywords(jobDescription) {
    const text = jobDescription.toLowerCase();
    
    // Common tech keywords to look for
    const keywords = [
        'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'golang', 'rust',
        'react', 'vue', 'angular', 'next.js', 'svelte',
        'node.js', 'express', 'django', 'flask', 'spring', 'asp.net',
        'mongodb', 'postgresql', 'mysql', 'sql', 'nosql', 'firebase', 'redis',
        'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'heroku',
        'git', 'github', 'gitlab', 'bitbucket',
        'rest', 'graphql', 'api', 'microservices',
        'agile', 'scrum', 'kanban',
        'html', 'css', 'sass', 'tailwind',
        'webpack', 'vite', 'npm', 'yarn',
        'testing', 'jest', 'mocha', 'cypress',
        'ci/cd', 'jenkins', 'github actions'
    ];
    
    const foundKeywords = [];
    keywords.forEach(keyword => {
        if (text.includes(keyword)) {
            foundKeywords.push(keyword);
        }
    });
    
    return foundKeywords;
}

// Analyze Skills Section
function analyzeSkills(resume, jobDescription) {
    const resumeText = resume.toLowerCase();
    const jobText = jobDescription.toLowerCase();
    
    // Check for skills section
    const hasSkillsSection = resumeText.includes('skills') || resumeText.includes('technical');
    
    // Count technical terms mentioned
    const skillTerms = ['javascript', 'python', 'react', 'node', 'sql', 'api', 'rest', 'docker', 'aws'];
    let skillCount = 0;
    skillTerms.forEach(term => {
        if (resumeText.includes(term)) skillCount++;
    });
    
    let score = 0;
    if (hasSkillsSection) score += 30;
    score += (skillCount / skillTerms.length) * 70;
    
    return Math.min(100, Math.round(score));
}

// Analyze Keywords Match
function analyzeKeywords(resumeText, requiredKeywords) {
    let matchCount = 0;
    requiredKeywords.forEach(keyword => {
        if (resumeText.includes(keyword)) {
            matchCount++;
        }
    });
    
    const score = requiredKeywords.length > 0 
        ? (matchCount / requiredKeywords.length) * 100 
        : 0;
    
    return Math.round(score);
}

// Analyze Formatting
function analyzeFormatting(resume) {
    let score = 50; // Base score
    
    // Check for email
    if (/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/.test(resume)) score += 15;
    
    // Check for phone
    if (/\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/.test(resume)) score += 15;
    
    // Check for sections (EXPERIENCE, EDUCATION, SKILLS, etc.)
    const sections = ['experience', 'education', 'skills', 'summary', 'objective'];
    let sectionCount = 0;
    sections.forEach(section => {
        if (resume.toLowerCase().includes(section)) sectionCount++;
    });
    score += (sectionCount / sections.length) * 20;
    
    return Math.min(100, score);
}

// Analyze Completeness
function analyzeCompleteness(resume) {
    let score = 0;
    const requiredSections = [
        { name: 'contact', weight: 10 },
        { name: 'summary', weight: 10 },
        { name: 'experience', weight: 25 },
        { name: 'education', weight: 20 },
        { name: 'skills', weight: 25 },
        { name: 'certifications', weight: 10 }
    ];
    
    const lowerResume = resume.toLowerCase();
    requiredSections.forEach(section => {
        if (lowerResume.includes(section.name)) {
            score += section.weight;
        }
    });
    
    return score;
}

// =====================================================
// Feedback Generation
// =====================================================

function generateFeedback(resume, jobDescription, requiredKeywords, resumeText) {
    const feedback = {
        skills: '',
        experience: '',
        education: '',
        foundKeywords: [],
        missingKeywords: []
    };
    
    // Skills feedback
    if (resumeText.includes('skills')) {
        const skillsMatch = requiredKeywords.filter(k => resumeText.includes(k));
        if (skillsMatch.length > 5) {
            feedback.skills = `✓ Good! Your resume mentions ${skillsMatch.length} relevant skills. Make sure to highlight the most important ones prominently.`;
        } else if (skillsMatch.length > 0) {
            feedback.skills = `Your resume mentions ${skillsMatch.length} relevant skills. Consider adding more technical skills mentioned in the job description.`;
        } else {
            feedback.skills = 'Your skills section could be improved. Try to include more of the technical skills mentioned in the job description.';
        }
    } else {
        feedback.skills = 'Add a dedicated Skills section to highlight your technical abilities clearly.';
    }
    
    // Experience feedback
    if (resumeText.includes('experience')) {
        const experienceLength = (resume.match(/experience/gi) || []).length;
        if (experienceLength > 3) {
            feedback.experience = '✓ Your experience section is well-detailed. Ensure you use action verbs and quantify achievements.';
        } else {
            feedback.experience = 'Expand your experience section with more details about your responsibilities and achievements.';
        }
    } else {
        feedback.experience = 'Add an Experience section documenting your professional background.';
    }
    
    // Education feedback
    if (resumeText.includes('education')) {
        feedback.education = '✓ Good! Your education section is present. Include relevant coursework or academic achievements if available.';
    } else {
        feedback.education = 'Add an Education section with your degree and institution.';
    }
    
    // Keywords analysis
    requiredKeywords.forEach(keyword => {
        if (resumeText.includes(keyword)) {
            feedback.foundKeywords.push(keyword);
        } else {
            feedback.missingKeywords.push(keyword);
        }
    });
    
    return feedback;
}

// =====================================================
// Suggestions Generation
// =====================================================

function generateSuggestions(skillsScore, keywordsScore, formattingScore, completenessScore, feedback) {
    const suggestions = [];
    
    if (skillsScore < 70) {
        suggestions.push('Add more technical skills relevant to the job description. Review the missing keywords section.');
    }
    
    if (keywordsScore < 60) {
        suggestions.push('Include industry-specific keywords from the job description. Use the exact terminology used in the posting.');
    }
    
    if (formattingScore < 80) {
        suggestions.push('Ensure your resume is well-formatted with clear sections. Use consistent fonts and proper spacing.');
    }
    
    if (completenessScore < 80) {
        suggestions.push('Complete all major resume sections: Summary, Experience, Education, and Skills.');
    }
    
    if (feedback.missingKeywords.length > 3) {
        suggestions.push(`Add the following missing keywords: ${feedback.missingKeywords.slice(0, 3).join(', ')}`);
    }
    
    if (!feedback.skills.includes('✓')) {
        suggestions.push('Create a dedicated Skills section organized by category (Languages, Frameworks, Tools, etc.)');
    }
    
    suggestions.push('Use action verbs (designed, implemented, developed) when describing your experience.');
    suggestions.push('Quantify your achievements with numbers and metrics whenever possible.');
    
    return suggestions;
}

// =====================================================
// Display Results
// =====================================================

function displayResults(results) {
    // Update overall score with animation
    animateScore('scoreNumber', 0, results.overallScore, 1000);
    
    // Update progress bar
    animateProgressBar('progressFill', results.overallScore);
    
    // Update score message
    updateScoreMessage(results.overallScore);
    
    // Update breakdown cards
    updateBreakdownCard('skillsProgress', 'skillsScore', results.skillsScore);
    updateBreakdownCard('keywordsProgress', 'keywordsScore', results.keywordsScore);
    updateBreakdownCard('formattingProgress', 'formattingScore', results.formattingScore);
    updateBreakdownCard('completenessProgress', 'completenessScore', results.completenessScore);
    
    // Update feedback sections
    document.getElementById('skillsFeedback').textContent = results.feedback.skills;
    document.getElementById('experienceFeedback').textContent = results.feedback.experience;
    document.getElementById('educationFeedback').textContent = results.feedback.education;
    
    // Display keywords
    displayKeywords(results.foundKeywords, results.missingKeywords);
    
    // Display suggestions
    displaySuggestions(results.suggestions);
}

function animateScore(elementId, start, end, duration) {
    const element = document.getElementById(elementId);
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.round(current);
    }, 16);
}

function animateProgressBar(elementId, percentage) {
    const element = document.getElementById(elementId);
    setTimeout(() => {
        element.style.width = percentage + '%';
    }, 100);
}

function updateScoreMessage(score) {
    let message = '';
    if (score >= 90) {
        message = 'Excellent! Your resume is well-optimized for this position. 🎉';
    } else if (score >= 75) {
        message = 'Great! Your resume is competitive. Review suggestions for further improvement. 👍';
    } else if (score >= 60) {
        message = 'Good start! Implement the suggestions to increase your match score. 📈';
    } else {
        message = 'Your resume needs improvement. Address the highlighted areas. 💪';
    }
    document.getElementById('scoreMessage').textContent = message;
}

function updateBreakdownCard(barId, scoreId, score) {
    const barElement = document.getElementById(barId);
    const scoreElement = document.getElementById(scoreId);
    
    setTimeout(() => {
        barElement.style.width = score + '%';
    }, 100);
    
    scoreElement.textContent = score + '%';
}

function displayKeywords(foundKeywords, missingKeywords) {
    const foundContainer = document.getElementById('foundKeywords');
    const missingContainer = document.getElementById('missingKeywords');
    
    // Display found keywords
    foundContainer.innerHTML = foundKeywords.map(keyword => 
        `<span class="keyword-tag">✓ ${keyword}</span>`
    ).join('');
    
    if (foundKeywords.length === 0) {
        foundContainer.innerHTML = '<p style="color: var(--text-light);">No keywords found. Add more relevant terms to your resume.</p>';
    }
    
    // Display missing keywords
    missingContainer.innerHTML = missingKeywords.map(keyword => 
        `<span class="keyword-tag">✗ ${keyword}</span>`
    ).join('');
    
    if (missingKeywords.length === 0) {
        missingContainer.innerHTML = '<p style="color: var(--text-light);">Great! You have all the keywords from the job description.</p>';
    }
}

function displaySuggestions(suggestions) {
    const list = document.getElementById('suggestionsList');
    list.innerHTML = suggestions.map(suggestion => 
        `<li>${suggestion}</li>`
    ).join('');
}

// =====================================================
// Utility Functions
// =====================================================

function clearJobDescription() {
    document.getElementById('jobDescription').value = '';
}

function toggleFeedback(element) {
    const header = element.closest('.feedback-header');
    const content = header.nextElementSibling;
    
    header.classList.toggle('collapsed');
    content.classList.toggle('collapsed');
}

function exportResults() {
    const score = document.getElementById('scoreNumber').textContent;
    const timestamp = new Date().toLocaleString();
    
    let reportText = `AI RESUME ANALYZER - REPORT\n`;
    reportText += `Generated: ${timestamp}\n\n`;
    reportText += `OVERALL SCORE: ${score}/100\n\n`;
    
    reportText += `BREAKDOWN:\n`;
    reportText += `- Skills: ${document.getElementById('skillsScore').textContent}\n`;
    reportText += `- Keywords: ${document.getElementById('keywordsScore').textContent}\n`;
    reportText += `- Formatting: ${document.getElementById('formattingScore').textContent}\n`;
    reportText += `- Completeness: ${document.getElementById('completenessScore').textContent}\n\n`;
    
    reportText += `FEEDBACK:\n`;
    reportText += `Skills: ${document.getElementById('skillsFeedback').textContent}\n`;
    reportText += `Experience: ${document.getElementById('experienceFeedback').textContent}\n`;
    reportText += `Education: ${document.getElementById('educationFeedback').textContent}\n\n`;
    
    reportText += `SUGGESTIONS:\n`;
    const suggestions = document.querySelectorAll('#suggestionsList li');
    suggestions.forEach((li, index) => {
        reportText += `${index + 1}. ${li.textContent}\n`;
    });
    
    // Create and download file
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(reportText));
    element.setAttribute('download', 'resume-analysis-report.txt');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}