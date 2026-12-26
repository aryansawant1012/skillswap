from typing import Dict, Any, List

CAREER_CURRICULA: Dict[str, Dict[str, Any]] = {
    "full-stack": {
        "title": "Full-Stack Web & AI Developer",
        "overview": "Master modern end-to-end software engineering, combining reactive frontend architectures (React, Next.js), resilient backend services (Node.js/Python), cloud infrastructure, and AI microservices.",
        "prerequisites": ["Basic Programming Logic", "HTML/CSS Fundamentals", "Git Version Control"],
        "stages": [
            {
                "stage_number": 1,
                "stage_title": "Foundational Modern Frontend & TypeScript",
                "duration_weeks": 4,
                "description": "Develop rock-solid fundamentals in modern TypeScript, reactive component state, and responsive Tailwind styling.",
                "key_competencies": ["TypeScript Typing & Generics", "React 18 Hooks & State Management", "Tailwind CSS & Glassmorphism", "REST API Integration & TanStack Query"],
                "practical_project": "Build an interactive, responsive analytics dashboard consuming live REST APIs with caching and client-side sorting/filtering.",
                "skillswap_mentor_topics": ["React & TypeScript Architecture", "Tailwind Design Systems"],
                "checkpoint_questions": ["When should you use useMemo/useCallback vs standard React renders?", "How does TanStack Query handle stale-while-revalidate caching?"]
            },
            {
                "stage_number": 2,
                "stage_title": "Scalable Backend Architecture & Databases",
                "duration_weeks": 4,
                "description": "Design secure RESTful APIs, JWT authentication protocols, database schema indexing, and transactional integrity.",
                "key_competencies": ["Node.js & Express / Fastify", "MongoDB & Mongoose Aggregation Pipelines", "JWT Access/Refresh Token Lifecycle", "Transaction Isolation & Escrow Systems"],
                "practical_project": "Construct an atomic multi-step booking engine with payment/escrow locking, JWT token refresh rotation, and role-based access control.",
                "skillswap_mentor_topics": ["Node.js Microservices", "MongoDB Aggregation Pipelines"],
                "checkpoint_questions": ["How do database transactions prevent race conditions in credit booking?", "What is the security advantage of HTTP-only refresh cookies?"]
            },
            {
                "stage_number": 3,
                "stage_title": "Real-Time Systems & AI Microservice Integration",
                "duration_weeks": 4,
                "description": "Connect real-time full-duplex communication protocols and integrate Python FastAPI machine learning services.",
                "key_competencies": ["Socket.IO Event Multiplexing", "WebRTC Peer-to-Peer Signaling & Media Streams", "FastAPI Asynchronous Endpoints", "Cosine Similarity Vector Matching"],
                "practical_project": "Build a live collaborative audio/video room with interactive chat and real-time AI recommendation widgets.",
                "skillswap_mentor_topics": ["Socket.IO Real-time Architecture", "FastAPI Machine Learning Services"],
                "checkpoint_questions": ["What is the role of STUN/TURN servers in WebRTC NAT traversal?", "How does asynchronous I/O benefit Python FastAPI throughput?"]
            },
            {
                "stage_number": 4,
                "stage_title": "Cloud DevOps, CI/CD & Production Capstone",
                "duration_weeks": 4,
                "description": "Containerize microservices, automate linting and test suites, and deploy to resilient production environments.",
                "key_competencies": ["Docker Multi-stage Builds", "GitHub Actions CI/CD Workflows", "Nginx Reverse Proxy & SSL", "Production Observability & Error Tracing"],
                "practical_project": "Complete end-to-end production deployment of a microservice application with zero-downtime rolling updates and automated health checks.",
                "skillswap_mentor_topics": ["Docker & Cloud Deployment", "System Architecture & Review"],
                "checkpoint_questions": ["How do multi-stage Docker builds reduce production image attack surfaces?", "What are the core metrics tracked in platform health monitors?"]
            }
        ]
    },
    "ai-ml": {
        "title": "Machine Learning & AI Engineer",
        "overview": "Transition from core mathematical statistics to training deep neural architectures, deploying transformer LLMs, and building real-time production inference APIs.",
        "prerequisites": ["Python Proficiency", "Linear Algebra & Calculus", "Pandas & Data Wrangling"],
        "stages": [
            {
                "stage_number": 1,
                "stage_title": "Data Engineering & Classical Machine Learning",
                "duration_weeks": 4,
                "description": "Master exploratory data analysis, feature engineering pipelines, and classical regression/classification algorithms.",
                "key_competencies": ["NumPy Vectorization", "Scikit-Learn Model Pipelines", "Feature Selection & Dimensionality Reduction (PCA)", "Cross-Validation & ROC-AUC Metrics"],
                "practical_project": "Develop an automated credit risk / customer churn predictor with end-to-end feature pipelines and model evaluation.",
                "skillswap_mentor_topics": ["Classical ML Pipelines", "Data Preprocessing Techniques"],
                "checkpoint_questions": ["Why is stratified K-fold cross validation critical on imbalanced datasets?", "What is the mathematical tradeoff between bias and variance?"]
            },
            {
                "stage_number": 2,
                "stage_title": "Deep Learning with PyTorch",
                "duration_weeks": 4,
                "description": "Construct, train, and optimize deep neural networks for computer vision and structured sequence modeling.",
                "key_competencies": ["PyTorch Tensors & Autograd", "Convolutional Neural Networks (CNNs)", "Loss Functions & Optimization (AdamW, Cosine Annealing)", "Transfer Learning with ResNet / EfficientNet"],
                "practical_project": "Train an image classification and anomaly detection model with data augmentation and real-time inference.",
                "skillswap_mentor_topics": ["PyTorch Neural Architectures", "GPU Optimization & Training"],
                "checkpoint_questions": ["How does backpropagation calculate gradients through computational graphs?", "Why does Batch Normalization accelerate neural convergence?"]
            },
            {
                "stage_number": 3,
                "stage_title": "Transformers, NLP & Modern LLM Applications",
                "duration_weeks": 4,
                "description": "Understand multi-head self-attention mechanisms, semantic embeddings, vector databases, and Retrieval-Augmented Generation (RAG).",
                "key_competencies": ["Attention Mechanisms & Transformers", "Hugging Face Transformers Ecosystem", "Vector Databases (FAISS, Chroma, Pinecone)", "RAG Pipelines & Prompt Orchestration"],
                "practical_project": "Build an intelligent domain-specific question answering system with semantic search and citation grounding.",
                "skillswap_mentor_topics": ["Transformers & NLP", "RAG & Vector Search Systems"],
                "checkpoint_questions": ["What is the algorithmic complexity of multi-head self-attention?", "How do semantic vector embeddings capture contextual meaning?"]
            },
            {
                "stage_number": 4,
                "stage_title": "MLOps, Model Deployment & Scalable Serving",
                "duration_weeks": 4,
                "description": "Package trained models into high-throughput inference microservices with monitoring and continuous retraining.",
                "key_competencies": ["FastAPI Asynchronous Model Serving", "ONNX Runtime & TensorRT Quantization", "Model Registry & Tracking (MLflow)", "Dockerized Inference Containers"],
                "practical_project": "Deploy an ultra-low-latency FastAPI prediction service packaged in Docker with request batching and health monitoring.",
                "skillswap_mentor_topics": ["FastAPI Model Serving", "Production MLOps & Inference"],
                "checkpoint_questions": ["How does FP16/INT8 quantization speed up inference throughput?", "What are the key signals of data drift in production models?"]
            }
        ]
    },
    "devops": {
        "title": "Cloud, DevOps & Site Reliability Engineer",
        "overview": "Architect resilient cloud-native infrastructure, automate CI/CD pipelines, container orchestration with Kubernetes, and maintain 99.99% system availability.",
        "prerequisites": ["Linux CLI Mastery", "Networking & DNS Basics", "Basic Bash/Python Scripting"],
        "stages": [
            {
                "stage_number": 1,
                "stage_title": "Linux Systems & Infrastructure Automation",
                "duration_weeks": 3,
                "description": "Master Unix server administration, systemd service management, secure SSH keys, and shell automation scripts.",
                "key_competencies": ["Linux File Permissions & Daemons", "Network Troubleshooting (curl, netstat, iptables)", "Bash Scripting & Cron Automation", "GitOps Principles"],
                "practical_project": "Author a robust server provisioning bash script that configures firewalls, creates isolated application users, and sets up automated log rotation.",
                "skillswap_mentor_topics": ["Linux Server Hardening", "Automation Scripting"],
                "checkpoint_questions": ["How do file permissions and umask interact in Linux security?", "What is the difference between TCP and UDP at the transport layer?"]
            },
            {
                "stage_number": 2,
                "stage_title": "Containers & Docker Microservices",
                "duration_weeks": 3,
                "description": "Master containerization, multi-stage compilation, volume persistence, and local microservice orchestration.",
                "key_competencies": ["Docker Engine Architecture", "Dockerfile Optimization & Layer Caching", "Docker Compose Multi-Container Networking", "Secrets Management"],
                "practical_project": "Create a unified Docker Compose setup running frontend, backend, MongoDB with replica sets, and Redis with persistent volumes.",
                "skillswap_mentor_topics": ["Docker Optimization", "Microservices Networking"],
                "checkpoint_questions": ["Why are smaller base images like Alpine or Distroless preferred?", "How do bridge networks isolate container communication?"]
            },
            {
                "stage_number": 3,
                "stage_title": "CI/CD Pipelines & Cloud Infrastructure (Terraform)",
                "duration_weeks": 4,
                "description": "Automate build-test-deploy cycles with GitHub Actions and declare immutable cloud infrastructure.",
                "key_competencies": ["GitHub Actions Workflows & Matrix Builds", "Terraform HCL Infrastructure-as-Code", "AWS / GCP Core Services (EC2, S3, IAM, VPC)", "Zero-Downtime Deployment Strategies"],
                "practical_project": "Build an automated CI/CD pipeline that tests code, builds Docker images, runs security scans, and triggers staging deployment.",
                "skillswap_mentor_topics": ["CI/CD Pipeline Design", "Terraform & Cloud Architecture"],
                "checkpoint_questions": ["What is the role of Terraform state locking in team environments?", "How does blue-green deployment eliminate service downtime?"]
            },
            {
                "stage_number": 4,
                "stage_title": "Kubernetes Orchestration & Observability",
                "duration_weeks": 4,
                "description": "Deploy, autoscale, and monitor distributed microservices across Kubernetes clusters.",
                "key_competencies": ["Kubernetes Pods, Deployments & Services", "Ingress Controllers & Cert-Manager", "Prometheus Metrics & Grafana Dashboards", "Log Aggregation with ELK/Loki"],
                "practical_project": "Deploy an autoscaling web application on Kubernetes with ingress routing, TLS certificates, and real-time Prometheus alerts.",
                "skillswap_mentor_topics": ["Kubernetes Cluster Management", "Prometheus & Grafana Observability"],
                "checkpoint_questions": ["How does Horizontal Pod Autoscaler (HPA) scale pods based on CPU/memory?", "What is the function of a Kubernetes Service abstraction?"]
            }
        ]
    }
}

def generate_career_roadmap(target_role: str, current_level: str = "beginner", timeframe_months: int = 6) -> Dict[str, Any]:
    """Generates an adaptive career roadmap tailored to the user's role and timeframe."""
    role_key = "full-stack"
    clean_role = target_role.lower()
    
    if any(k in clean_role for k in ["ai", "machine learning", "data science", "nlp", "deep learning", "python"]):
        role_key = "ai-ml"
    elif any(k in clean_role for k in ["cloud", "devops", "kubernetes", "docker", "sre", "infrastructure"]):
        role_key = "devops"
    else:
        role_key = "full-stack"

    curriculum = CAREER_CURRICULA.get(role_key, CAREER_CURRICULA["full-stack"])
    
    # Adapt stages based on current_level
    stages = curriculum["stages"]
    if current_level.lower() == "intermediate":
        # Adjust first stage to be accelerated refresher
        stages = [
            {**stages[0], "duration_weeks": 2, "stage_title": f"{stages[0]['stage_title']} (Rapid Refresher)"},
            *stages[1:]
        ]

    total_weeks = sum(s["duration_weeks"] for s in stages)

    return {
        "target_role": target_role.title() if target_role else curriculum["title"],
        "category_title": curriculum["title"],
        "overview": curriculum["overview"],
        "current_level": current_level.capitalize(),
        "timeframe_months": timeframe_months,
        "total_estimated_weeks": total_weeks,
        "prerequisites": curriculum["prerequisites"],
        "stages": stages,
        "career_tips": [
            "Schedule weekly 1-on-1 peer code reviews with SkillSwap mentors to validate your progress.",
            "Commit practical project code to GitHub daily with clear descriptive commit messages.",
            "Write mini-tutorials or technical summaries in the SkillSwap Community Forum to cement your understanding."
        ]
    }
