<!-- HOW TO EDIT
     Text: change it right here.
     Words inside the pictures (name, card, project map): change design/edit-me.yml. GitHub redraws them for you.
     Guide: design/README.md -->

<a href="https://3bsalam-1.github.io/Portfolio/"><picture><source media="(max-width: 600px)" srcset="./assets/profile/photo-phone.svg"><source media="(min-width: 768px) and (max-width: 880px)" srcset="./assets/profile/photo-phone.svg"><img src="./assets/profile/photo.svg" width="100%" alt="Ahmed Mohamed Abdulsalam, AI Engineer. A photo of bolts and washers on a white table, each one outlined."></picture></a>

**Open to AI Engineer and Computer Vision Engineer roles, remote or on site in Egypt.**

<p>
<a href="https://3bsalam-1.github.io/Portfolio/"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/profile/button-portfolio-dark.svg"><img src="./assets/profile/button-portfolio-light.svg" height="40" alt="Portfolio"></picture></a>
<a href="https://www.linkedin.com/in/ahmed-abdulsalam1/"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/profile/button-linkedin-dark.svg"><img src="./assets/profile/button-linkedin-light.svg" height="40" alt="LinkedIn"></picture></a>
<a href="mailto:3bsalam0@gmail.com"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/profile/button-email-dark.svg"><img src="./assets/profile/button-email-light.svg" height="40" alt="Email"></picture></a>
<a href="https://www.kaggle.com/ahmedmohamedab"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/profile/button-kaggle-dark.svg"><img src="./assets/profile/button-kaggle-light.svg" height="40" alt="Kaggle"></picture></a>
</p>

<a href="https://3bsalam-1.github.io/Portfolio/"><picture><source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="./assets/profile/card-phone-dark.svg"><source media="(max-width: 600px)" srcset="./assets/profile/card-phone-light.svg"><source media="(min-width: 768px) and (max-width: 880px) and (prefers-color-scheme: dark)" srcset="./assets/profile/card-phone-dark.svg"><source media="(min-width: 768px) and (max-width: 880px)" srcset="./assets/profile/card-phone-light.svg"><source media="(prefers-color-scheme: dark)" srcset="./assets/profile/card-dark.svg"><img src="./assets/profile/card-light.svg" width="100%" alt="Profile card with my portrait, current role, degree, location, languages and main tools."></picture></a>

## Model card

### Intended use

- **AI Engineer:** LLM features, RAG, search and agent tools, from choosing the model to running the API.
- **Computer Vision Engineer:** object detection and OCR, including tiny objects and messy phone photos.
- **AI Instructor:** Python, computer vision, YOLO and generative AI.

### Evaluation

| System | Result |
|:--|--:|
| **[Screw Detector](https://github.com/3bsalam-1/Screw-Detector)** <br> Finds bolts and washers 10 to 15 pixels wide. Searching the photo in slices raised F1 from 89.6%. | **93.3%** F1 |
| **[RobustDocOCR](https://github.com/3bsalam-1/RobustDocOCR)** <br> Straightens and cleans phone photos of documents before OCR. | **+12%** accuracy |
| **[OpenWA-mini](https://github.com/3bsalam-1/OpenWA-mini)** <br> Sends one-time passwords on WhatsApp from one Docker container. | **222** tests |
| **[architecture-extractor](https://github.com/3bsalam-1/architecture-extractor)** <br> An agent skill that turns a codebase into an engineering handbook. | **22** sections |

<sub>The photo at the top is from the test set of my <a href="https://github.com/3bsalam-1/Screw-Detector">Screw Detector</a> project, with its labelled outlines: bolts in blue, washers in orange.</sub>

## Systems in production

<a href="https://3bsalam-1.github.io/Portfolio/"><picture><source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="./assets/profile/system-phone-dark.svg"><source media="(max-width: 600px)" srcset="./assets/profile/system-phone-light.svg"><source media="(min-width: 768px) and (max-width: 880px) and (prefers-color-scheme: dark)" srcset="./assets/profile/system-phone-dark.svg"><source media="(min-width: 768px) and (max-width: 880px)" srcset="./assets/profile/system-phone-light.svg"><source media="(prefers-color-scheme: dark)" srcset="./assets/profile/system-dark.svg"><img src="./assets/profile/system-light.svg" width="100%" alt="Diagram of the AI engine I built for JobIN: a FastAPI service puts jobs on a Redis queue, three workers process them with an open-source LLM, multilingual embeddings and Whisper, and results go to a Faiss index saved in MySQL."></picture></a>

**JobIN AI engine:** speech, text and profiles come in through FastAPI and wait on a Redis queue. Three workers run the LLM, the embeddings and Whisper. The Faiss index is saved to MySQL.

**Mustasharuna search:** turns a question in Arabic or English into search filters. Every value is checked against an allowed list, so made-up filters do not get through.

**Sel3a order notes:** reads Egyptian Arabic order notes and finds extra delivery stops. It uses an LLM API first, then a local Ollama model, then rules.

## Projects

<a href="https://github.com/3bsalam-1?tab=repositories"><picture><source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="./assets/profile/map-phone-dark.svg"><source media="(max-width: 600px)" srcset="./assets/profile/map-phone-light.svg"><source media="(min-width: 768px) and (max-width: 880px) and (prefers-color-scheme: dark)" srcset="./assets/profile/map-phone-dark.svg"><source media="(min-width: 768px) and (max-width: 880px)" srcset="./assets/profile/map-phone-light.svg"><source media="(prefers-color-scheme: dark)" srcset="./assets/profile/map-dark.svg"><img src="./assets/profile/map-light.svg" width="100%" alt="Map of my projects on three lines: LLM and agents, computer vision, and backend. Some projects are on two lines."></picture></a>

Some of these are in the results table above. More to look at:

- **[Roadmap API](https://github.com/3bsalam-1/Roadmap-api):** writes learning roadmaps with RAG over a PDF library. FastAPI, Pinecone and Docker.
- **[git-safety-guardian](https://github.com/3bsalam-1/git-safety-guardian):** makes AI agents ask before they run risky git commands.
- **[Calorie detector](https://github.com/3bsalam-1/Calories-Image-Detector):** recognises 35 kinds of food in a photo and estimates calories. TensorFlow and FastAPI.

```bash
pip install screw-detector                          # find tiny bolts and washers
pip install RobustDocOCR                            # clean phone photos before OCR
npx skills add 3bsalam-1/architecture-extractor     # turn a codebase into a handbook
npx skills add 3bsalam-1/git-safety-guardian        # make AI agents ask before risky git commands
```

## Experience

**AI Instructor, [Information Technology Institute (ITI)](https://iti.gov.eg)** <br>
Feb 2026 to now. I teach Python, computer vision, YOLO and generative AI, with three cohorts so far. For the December 2026 Python course I wrote 15 notebooks and 7 team project kits, and built an auto-grader that runs each notebook against hidden tests and writes feedback for each student. An earlier grader scored 120+ submissions.

**AI Engineer, ExGate (Saudi Arabia) and StintHub (Egypt)** <br>
May to Sep 2026. I built JobIN's AI engine and the Arabic and English search behind Mustasharuna, a consultant marketplace. I also trained the team on AI coding tools, which made routine tasks about 70% faster.

**Freelance Machine Learning Engineer** <br>
Jan 2023 to Apr 2026. I delivered 5+ systems for food, automotive, logistics and document clients, and published 2 packages on PyPI.

## Education

**B.Sc. Computer Science**, Suez Canal University, 2024 (Very Good). Graduation project: [FitSync](https://github.com/3bsalam-1/FitSync), a fitness app where I built the machine learning and its FastAPI service. <br>
**Certificates:** Getting Started with Deep Learning (NVIDIA), Supervised Machine Learning (Coursera), Python Project: pillow, tesseract and OpenCV (Coursera)

## Just for fun

My GitHub activity as a space shooter. It plays a new game every day.

<img src="./assets/space_shooter.webp" width="100%" alt="Animated space shooter game where a ship shoots at my GitHub contribution graph.">
