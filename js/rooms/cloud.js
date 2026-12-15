// Salle 17 — Salle cloud : politiques IAM et Terraform
(() => {
  const arr = x => x === undefined ? [] : Array.isArray(x) ? x : [x];
  const RISKY = [
    [/^iam:(PassRole|CreatePolicyVersion|SetDefaultPolicyVersion|AttachUserPolicy|AttachRolePolicy|PutUserPolicy|PutRolePolicy|CreateAccessKey|UpdateLoginProfile|CreateLoginProfile|AddUserToGroup|UpdateAssumeRolePolicy)$/i, 'Permet de s\'attribuer plus de droits (élévation de privilèges IAM)'],
    [/^sts:AssumeRole$/i, 'Permet d\'endosser d\'autres rôles'],
    [/^(lambda:(CreateFunction|UpdateFunctionCode)|ec2:RunInstances|cloudformation:CreateStack)$/i, 'Combinée à iam:PassRole, permet d\'exécuter du code avec un autre rôle'],
    [/^(s3:PutBucketPolicy|s3:PutBucketAcl|s3:PutObjectAcl)$/i, 'Peut rendre un bucket ou des fichiers publics'],
    [/^(kms:Decrypt|secretsmanager:GetSecretValue|ssm:GetParameter[s]?)$/i, 'Accès à des secrets'],
    [/^(cloudtrail:(StopLogging|DeleteTrail|UpdateTrail)|guardduty:DeleteDetector|logs:DeleteLogGroup)$/i, 'Permet d\'effacer les traces (journalisation, détection)'],
    [/^(s3:DeleteBucket|ec2:TerminateInstances|rds:DeleteDBInstance)$/i, 'Destruction de ressources'],
  ];
  function iam(text) {
    let pol; try { pol = JSON.parse(text); } catch (e) { throw new Error('JSON invalide : ' + e.message); }
    const out = [], st = arr(pol.Statement);
    if (!st.length) throw new Error('Aucun « Statement » dans cette politique');
    st.forEach((s, i) => {
      const tag = s.Sid ? `« ${s.Sid} »` : `n°${i + 1}`, acts = arr(s.Action), res = arr(s.Resource), allow = s.Effect === 'Allow';
      if (!allow) { out.push(['ok', tag, `Interdiction explicite (Deny) de ${acts.join(', ') || arr(s.NotAction).join(', ')}`]); return; }
      if (s.Principal === '*' || arr(s.Principal?.AWS).includes('*')) out.push([s.Condition ? 'warn' : 'bad', tag, `Principal « * » : ouvert à n'importe qui sur Internet${s.Condition ? ' (avec une condition : vérifie-la)' : ''}`]);
      if (acts.includes('*')) out.push(['bad', tag, 'Action « * » : toutes les actions de tous les services (administrateur complet)']);
      acts.filter(a => /^[a-z0-9-]+:\*$/i.test(a)).forEach(a => out.push(['bad', tag, `${a} : toutes les actions du service ${a.split(':')[0]}`]));
      acts.filter(a => /\*/.test(a) && !/^\*$|:\*$/.test(a)).forEach(a => out.push(['warn', tag, `Joker partiel ${a} : vérifie toutes les actions couvertes`]));
      if (s.NotAction) out.push(['warn', tag, `NotAction avec Allow : autorise tout SAUF ${arr(s.NotAction).join(', ')}, y compris les services futurs`]);
      if (res.includes('*') && acts.some(a => !/^(.*:)?(Get|List|Describe)/i.test(a))) out.push(['warn', tag, 'Resource « * » avec des actions d\'écriture : limite aux ARN nécessaires']);
      acts.forEach(a => RISKY.forEach(([re, why]) => { if (re.test(a)) out.push(['warn', tag, `${a} — ${why}`]); }));
      if (!s.Condition && acts.some(a => /^iam:|^sts:/i.test(a))) out.push(['warn', tag, 'Actions IAM sans condition (MFA, IP source, tags) : ajoute une Condition si possible']);
    });
    if (!out.some(x => x[0] !== 'ok')) out.push(['ok', 'Politique', 'Pas de droit excessif détecté']);
    return out;
  }

  const TF = [
    [/acl\s*=\s*"public-read(-write)?"/, 'bad', 'Bucket S3 public (acl public-read)'],
    [/block_public_(acls|policy)\s*=\s*false|restrict_public_buckets\s*=\s*false/, 'bad', 'Blocage de l\'accès public S3 désactivé'],
    [/cidr_blocks\s*=\s*\[\s*"0\.0\.0\.0\/0"\s*\][\s\S]{0,0}/, 'warn', 'Règle ouverte à tout Internet (0.0.0.0/0)'],
    [/from_port\s*=\s*(22|3389)[\s\S]{0,120}?0\.0\.0\.0\/0/, 'bad', 'SSH ou RDP ouvert à tout Internet'],
    [/from_port\s*=\s*0[\s\S]{0,80}?to_port\s*=\s*65535[\s\S]{0,120}?0\.0\.0\.0\/0|protocol\s*=\s*"-1"[\s\S]{0,120}?0\.0\.0\.0\/0/, 'bad', 'Tous les ports ouverts à tout Internet'],
    [/publicly_accessible\s*=\s*true/, 'bad', 'Base de données accessible depuis Internet'],
    [/(storage_encrypted|encrypted)\s*=\s*false/, 'warn', 'Chiffrement au repos désactivé'],
    [/(access_key|secret_key|password)\s*=\s*"[^"$]{6,}"/, 'bad', 'Secret écrit en dur dans le code Terraform'],
    [/http_tokens\s*=\s*"optional"/, 'warn', 'IMDSv1 autorisé : facilite le vol d\'identifiants par SSRF (utilise http_tokens = "required")'],
    [/skip_final_snapshot\s*=\s*true/, 'warn', 'Pas de sauvegarde finale à la suppression de la base'],
    [/versioning\s*\{[^}]*enabled\s*=\s*false/, 'warn', 'Versionnage S3 désactivé (pas de retour arrière en cas d\'effacement ou de rançongiciel)'],
    [/"Action"\s*:\s*"\*"|actions\s*=\s*\[\s*"\*"\s*\]/, 'bad', 'Politique IAM avec Action « * »'],
    [/deletion_protection\s*=\s*false/, 'warn', 'Protection contre la suppression désactivée'],
  ];
  function tf(text) {
    const out = [];
    const blocks = text.split(/(?=^resource\s+")/m);
    blocks.forEach(bk => {
      const name = (bk.match(/^resource\s+"([^"]+)"\s+"([^"]+)"/) || []).slice(1).join('.') || 'hors ressource';
      TF.forEach(([re, sev, msg]) => { if (re.test(bk)) out.push([sev, name, msg]); });
    });
    if (/aws_s3_bucket"/.test(text) && !/server_side_encryption/.test(text)) out.push(['warn', 'aws_s3_bucket', 'Pas de configuration de chiffrement côté serveur visible']);
    if (/resource\s+"aws_/.test(text) && !/aws_cloudtrail/.test(text)) out.push(['warn', 'compte', 'Aucune ressource aws_cloudtrail : les actions sur le compte ne sont peut-être pas journalisées']);
    if (!out.length) out.push(['ok', '—', 'Rien de dangereux repéré']);
    const o = { bad: 3, warn: 2, ok: 1 }; return out.sort((a, b) => o[b[0]] - o[a[0]]);
  }

  const SAMPLE_IAM = JSON.stringify({ Version: '2012-10-17', Statement: [
    { Sid: 'DevTout', Effect: 'Allow', Action: '*', Resource: '*' },
    { Sid: 'Deploiement', Effect: 'Allow', Action: ['lambda:UpdateFunctionCode', 'iam:PassRole', 's3:*'], Resource: '*' },
    { Sid: 'LectureLogs', Effect: 'Allow', Action: ['logs:GetLogEvents', 'logs:DescribeLogGroups'], Resource: 'arn:aws:logs:eu-west-3:111122223333:log-group:/app/*' },
    { Sid: 'PasDeSuppressionTrail', Effect: 'Deny', Action: ['cloudtrail:StopLogging', 'cloudtrail:DeleteTrail'], Resource: '*' },
  ] }, null, 2);
  const SAMPLE_BUCKET = JSON.stringify({ Version: '2012-10-17', Statement: [{ Sid: 'PublicRead', Effect: 'Allow', Principal: '*', Action: 's3:GetObject', Resource: 'arn:aws:s3:::hangar51-sauvegardes/*' }] }, null, 2);
  const SAMPLE_TF = `# main.tf — exemple fictif
resource "aws_s3_bucket" "sauvegardes" {
  bucket = "hangar51-sauvegardes"
  acl    = "public-read"
}

resource "aws_security_group" "web" {
  name = "web"
  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "boutique" {
  engine              = "mysql"
  username            = "admin"
  password            = "Hangar51-db"
  publicly_accessible = true
  storage_encrypted   = false
  skip_final_snapshot = true
}

resource "aws_instance" "app" {
  ami           = "ami-0abcdef1234567890"
  instance_type = "t3.micro"
  metadata_options {
    http_tokens = "optional"
  }
}`;

  const show = (o, r, label) => {
    const n = r.filter(x => x[0] === 'bad').length, w = r.filter(x => x[0] === 'warn').length;
    o.innerHTML = `<div class="row"><span class="tag ${n ? 'bad' : w ? 'warn' : 'ok'}" style="font-size:15px;padding:3px 12px">${n} critique(s) · ${w} à revoir</span></div>` +
      `<div class="scroll"><table class="kv"><tr><th></th><th>Où</th><th>Constat</th></tr>${r.map(([t, where, msg]) => `<tr><td><span class="tag ${t}">●</span></td><td class="mono">${H.esc(where)}</td><td>${H.esc(msg)}</td></tr>`).join('')}</table></div>`;
    H.setResult(label, r.filter(x => x[0] !== 'ok').map(x => `[${x[0]}] ${x[1]} : ${x[2]}`).join('\n') || 'Rien à signaler');
  };

  H.register('cloud', {
    num: '17', name: 'Salle cloud', tools: 'Politiques IAM · Buckets S3 · Terraform',
    intro: 'Une salle vitrée, pleine de câbles qui montent vers le toit : tout part dans les nuages. Ici on relit les droits et l\'infrastructure-as-code avant que ça parte en production.',
    render(v) {
      H.tabs(v, [
        { id: 'iam', label: 'Politique IAM', render(b) {
          b.innerHTML = `<div class="grid2"><div class="card"><h3>Politique au format JSON</h3><p class="hint">Politique d'utilisateur, de rôle ou de bucket S3 (AWS). Exemples fictifs.</p><div class="row"><button class="btn" id="ia-a">Politique d'utilisateur</button><button class="btn" id="ia-b">Politique de bucket</button></div><textarea id="ia-in" style="min-height:280px">${H.esc(SAMPLE_IAM)}</textarea><button class="btn primary" id="ia-go" style="margin-top:8px">Auditer</button></div><div class="card"><h3>Résultat</h3><div id="ia-out"></div></div></div>`;
          const run = () => { const o = H.$('#ia-out', b); try { show(o, iam(H.$('#ia-in', b).value), 'Audit de politique IAM'); o.appendChild(H.askBtn(() => 'Réécris cette politique selon le moindre privilège')); } catch (e) { o.innerHTML = `<p class="tag bad">${H.esc(e.message)}</p>`; } };
          H.$('#ia-a', b).onclick = () => { H.$('#ia-in', b).value = SAMPLE_IAM; run(); };
          H.$('#ia-b', b).onclick = () => { H.$('#ia-in', b).value = SAMPLE_BUCKET; run(); };
          H.$('#ia-go', b).onclick = run; run();
        }},
        { id: 'terraform', label: 'Terraform', render(b) {
          b.innerHTML = `<div class="grid2"><div class="card"><h3>Fichiers .tf</h3><textarea id="tf-in" style="min-height:360px">${H.esc(SAMPLE_TF)}</textarea><button class="btn primary" id="tf-go" style="margin-top:8px">Auditer</button></div><div class="card"><h3>Résultat</h3><div id="tf-out"></div></div></div>`;
          const run = () => { const o = H.$('#tf-out', b); show(o, tf(H.$('#tf-in', b).value), 'Audit Terraform'); o.appendChild(H.askBtn(() => 'Corrige ce code Terraform')); };
          H.$('#tf-go', b).onclick = run; run();
        }},
      ]);
    },
    iam, tf,
    kb: [
      [['iam','moindre privilege','moindre privilège','politique'], 'Moindre privilège : n\'accorder que les actions nécessaires, sur les ressources nécessaires (ARN précis), avec des conditions si possible. « Action: * » et « Resource: * » ensemble font un administrateur complet. IAM Access Analyzer peut générer une politique à partir de l\'activité réelle.'],
      [['passrole','elevation','élévation'], 'iam:PassRole permet de confier un rôle à un service (Lambda, EC2). Combiné à la création de fonction ou d\'instance, un utilisateur peut exécuter du code avec les droits d\'un rôle plus puissant que lui.'],
      [['s3','bucket','public'], 'Un bucket public est l\'une des fuites cloud les plus fréquentes. Active « Block Public Access » au niveau du compte, et ne publie des fichiers que via CloudFront avec une identité d\'origine.'],
      [['terraform','iac','checkov','tfsec'], 'Pour automatiser : checkov, tfsec (trivy config) ou KICS scannent le Terraform dans la CI et bloquent la fusion en cas de règle critique.'],
      [['imds','metadonnees','métadonnées','169.254'], 'Le service de métadonnées EC2 (169.254.169.254) donne des identifiants temporaires au rôle de l\'instance. Avec IMDSv1, une simple faille SSRF suffit pour les voler ; IMDSv2 (http_tokens = "required") l\'empêche.'],
      [['cloudtrail','journalisation'], 'CloudTrail journalise les appels à l\'API AWS : sans lui, impossible de savoir qui a fait quoi après un incident. Active-le dans toutes les régions, envoie les journaux vers un compte séparé et protège-les contre la suppression.'],
    ],
  });
})();
