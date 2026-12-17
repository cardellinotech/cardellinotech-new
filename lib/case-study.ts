export type CaseStudyService = 'cicd' | 'sre' | 'platform' | 'cloud';

export type CaseStudyCard = {
  service: CaseStudyService;
  label: string;
  title: string;
  challenge: string;
  approach: string;
  result: string;
};

export type CaseStudyBrief = {
  label: string;
  title: string;
  facts: { label: string; value: string }[];
  challenge: string;
  approach: string;
  result: string;
  stack: string[];
};

export type CaseStudy = {
  eyebrow: string;
  title: [string, string];
  intro: string;
  facts: { label: string; value: string }[];
  rowLabels: { challenge: string; approach: string; result: string };
  cards: CaseStudyCard[];
  stackLabel: string;
  stack: string[];
  more: CaseStudyBrief[];
  note: string;
  cta: string;
};

const stack = ['Google Cloud', 'Kubernetes', 'Flux', 'Helm', 'Terraform & Terragrunt', 'Atlantis', 'KEDA', 'Prometheus', 'Grafana', 'OpenTelemetry', 'PagerDuty', 'k6', 'GitLab CI'];

const briefStack = ['Google Cloud', 'GKE', 'Terraform', 'Cloud SQL', 'Helm', 'cert-manager', 'external-dns', 'ingress-nginx', 'Keycloak', 'Cloud Build', 'GitLab CI', 'tflint'];

const german: CaseStudy = {
  eyebrow: 'Aus der Praxis',
  title: ['Vier Leistungen.', 'Ein echtes Projekt.'],
  intro: 'Von 2024 bis 2026 habe ich Infrastruktur, Deployments und Monitoring einer US-Plattform für Online-Gaming betreut. Vier Ausschnitte zeigen, wie meine Leistungen dort konkret aussahen.',
  facts: [
    { label: 'Kunde', value: 'US-Plattform für Online-Gaming' },
    { label: 'Zeitraum', value: '2024–2026' },
    { label: 'Rolle', value: 'Freelance DevOps & Platform Engineer' },
    { label: 'Umfeld', value: 'Google Cloud, 3 Umgebungen, 2 Kubernetes-Cluster' },
  ],
  rowLabels: { challenge: 'Ausgangslage', approach: 'Umsetzung', result: 'Ergebnis' },
  cards: [
    {
      service: 'cicd',
      label: 'DevOps & CI/CD',
      title: 'Ein geprüfter Weg für jeden Service.',
      challenge: 'Fünf Services in PHP und Node.js, darunter ein neuer Payment-Service, sollten einheitlich und reproduzierbar ausgeliefert werden.',
      approach: 'Container-Images und Helm-Charts für jeden Service, dazu GitLab-Pipelines mit Dockerfile-Linting (Hadolint) und Schwachstellen-Scans (Trivy).',
      result: 'Alle Services gingen denselben Weg ins Cluster. Der Payment-Service war 17 Tage nach dem ersten Container-Build für die Produktion freigegeben.',
    },
    {
      service: 'sre',
      label: 'Site Reliability Engineering',
      title: 'Engpässe mit Daten finden, nicht raten.',
      challenge: 'Unter Last stieg die P95-Latenz des Spiele-Endpunkts von 4,7 auf 11 Sekunden.',
      approach: 'Cloud Logging und k6-Lasttests zeigten die Ursache: Lief ein Cache ab, bauten ihn alle Worker gleichzeitig neu auf. Mit einem Cache-Lock baute danach nur noch ein Worker neu.',
      result: 'Die Ursache war behoben, statt sie mit mehr Pods zu überdecken. Alerts auf Worker-Queues und Speicher meldeten Engpässe über PagerDuty und Telegram.',
    },
    {
      service: 'platform',
      label: 'Platform Engineering',
      title: 'Zwei Cluster, ein Regelwerk in Git.',
      challenge: 'Staging und Produktion sollten gleich aufgebaut sein und sich nachvollziehbar betreiben lassen.',
      approach: 'GitOps mit Flux: eine gemeinsame Basis mit Overlays pro Umgebung, Operatoren für MongoDB, MySQL und Redis, verschlüsselte Secrets und automatische Updates per Renovate.',
      result: 'Jede Änderung an den Clustern war ein nachvollziehbarer Commit. Nach dem Wechsel auf Ingress waren neue Pods rund 30 Sekunden früher bereit.',
    },
    {
      service: 'cloud',
      label: 'Cloud Engineering',
      title: 'Infrastruktur als Code. Skalierung nach Bedarf.',
      challenge: 'KEDA startete deutlich mehr Pods als nötig, weil schon der Start neuer PHP-Worker wie Last aussah.',
      approach: 'CPU-Requests, Schwellwerte und Stabilisierungsfenster anhand echter Worker-Metriken neu eingestellt. Die GCP-Infrastruktur aller drei Umgebungen als Terraform/Terragrunt-Code, Änderungen per Atlantis im Merge Request.',
      result: 'Die Skalierung folgte der tatsächlichen Last. Pipelines meldeten sich per OIDC an und kamen ohne langlebige Cloud-Schlüssel aus.',
    },
  ],
  stackLabel: 'Eingesetzte Tools',
  stack,
  more: [
    {
      label: 'Weiteres Projekt',
      title: 'Von der ersten App zur gemeinsamen Plattform.',
      facts: [
        { label: 'Kunde', value: 'Fintech-Plattform für Auszahlungen' },
        { label: 'Zeitraum', value: '2023' },
        { label: 'Rolle', value: 'Freelance DevOps & Platform Engineer' },
      ],
      challenge: 'Eine Web-App für Auszahlungen mit Backend, Frontend, Keycloak-Login und Elasticsearch sollte in der Google Cloud laufen.',
      approach: 'Cluster, Netz, Cloud SQL und DNS als Terraform-Code, Zertifikate und DNS-Einträge automatisch über cert-manager und external-dns, Images aus Cloud Build. Daraus entstand eine gemeinsame Plattform mit privatem, regionalem GKE-Cluster, GitLab Agent und getesteten CI-Vorlagen für Terraform.',
      result: 'Die Datenbanken waren nur intern erreichbar, und external-dns kam per Workload Identity ohne Schlüsseldatei aus. Terraform-Code durchlief Format-Check, Validierung und tflint, bevor Plan und Apply liefen.',
      stack: briefStack,
    },
  ],
  note: 'Kunden anonymisiert. Details gern im Gespräch.',
  cta: 'Ähnliche Herausforderung? Projekt anfragen',
};

const english: CaseStudy = {
  eyebrow: 'In practice',
  title: ['Four services.', 'One real project.'],
  intro: 'From 2024 to 2026, I managed the infrastructure, deployments and monitoring of a US online gaming platform. Four snapshots show what my services looked like in practice.',
  facts: [
    { label: 'Client', value: 'US online gaming platform' },
    { label: 'Period', value: '2024–2026' },
    { label: 'Role', value: 'Freelance DevOps & Platform Engineer' },
    { label: 'Environment', value: 'Google Cloud, 3 environments, 2 Kubernetes clusters' },
  ],
  rowLabels: { challenge: 'Challenge', approach: 'Approach', result: 'Outcome' },
  cards: [
    {
      service: 'cicd',
      label: 'DevOps & CI/CD',
      title: 'One verified path for every service.',
      challenge: 'Five PHP and Node.js services, including a new payment service, needed consistent and reproducible delivery.',
      approach: 'Container images and Helm charts for every service, plus GitLab pipelines with Dockerfile linting (Hadolint) and vulnerability scans (Trivy).',
      result: 'Every service took the same path into the cluster. The payment service was approved for production 17 days after its first container build.',
    },
    {
      service: 'sre',
      label: 'Site Reliability Engineering',
      title: 'Find bottlenecks with data, not guesswork.',
      challenge: 'Under load, the P95 latency of the games endpoint rose from 4.7 to 11 seconds.',
      approach: 'Cloud Logging and k6 load tests revealed the cause: whenever a cache expired, every worker rebuilt it at once. With a cache lock, only one worker rebuilt it from then on.',
      result: 'The root cause was fixed instead of masked with more pods. Alerts on worker queues and memory reported bottlenecks via PagerDuty and Telegram.',
    },
    {
      service: 'platform',
      label: 'Platform Engineering',
      title: 'Two clusters, one source of truth in Git.',
      challenge: 'Staging and production needed an identical setup and traceable operations.',
      approach: 'GitOps with Flux: a shared base with per-environment overlays, operators for MongoDB, MySQL and Redis, encrypted secrets and automated updates via Renovate.',
      result: 'Every change to the clusters was a traceable commit. After the switch to Ingress, new pods were ready about 30 seconds sooner.',
    },
    {
      service: 'cloud',
      label: 'Cloud Engineering',
      title: 'Infrastructure as code. Scaling on demand.',
      challenge: 'KEDA started far more pods than needed because even the startup of new PHP workers looked like load.',
      approach: 'Recalibrated CPU requests, thresholds and stabilization windows using real worker metrics. The GCP infrastructure for all three environments as Terraform/Terragrunt code, with changes via Atlantis in merge requests.',
      result: 'Scaling followed actual load. Pipelines authenticated via OIDC, without long-lived cloud keys.',
    },
  ],
  stackLabel: 'Tools used',
  stack,
  more: [
    {
      label: 'Another project',
      title: 'From the first app to a shared platform.',
      facts: [
        { label: 'Client', value: 'Fintech platform for payouts' },
        { label: 'Period', value: '2023' },
        { label: 'Role', value: 'Freelance DevOps & Platform Engineer' },
      ],
      challenge: 'A payout web app with a backend, a frontend, Keycloak login and Elasticsearch needed to run on Google Cloud.',
      approach: 'Cluster, network, Cloud SQL and DNS as Terraform code, with certificates and DNS records managed automatically by cert-manager and external-dns, and images built by Cloud Build. This grew into a shared platform with a private regional GKE cluster, the GitLab agent and tested CI templates for Terraform.',
      result: 'The databases were reachable only internally, and external-dns used Workload Identity instead of a key file. Terraform code passed format checks, validation and tflint before plan and apply ran.',
      stack: briefStack,
    },
  ],
  note: 'Clients anonymized. Happy to share more in a conversation.',
  cta: 'Facing something similar? Let’s talk',
};

/** Anonymized case studies. Every statement was checked against the client projects; that evidence stays outside this public repository. */
export function getCaseStudy(en: boolean): CaseStudy {
  return en ? english : german;
}
