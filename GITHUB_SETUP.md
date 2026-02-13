# Push to GitHub

Follow these steps to add this project to your GitHub account.

## 1. Create a new repository on GitHub

1. Go to [github.com](https://github.com) and sign in
2. Click **New repository**
3. Name it (e.g. `scientific-calculator`)
4. **Do not** initialize with README (we already have one)
5. Click **Create repository**

## 2. Add Git and push

In your terminal, from the project folder:

```bash
cd "c:\Users\shiva\OneDrive\Desktop\scientific calculator"

# Initialize Git (if not already)
git init

# Add all files (respects .gitignore - excludes .env, node_modules, data, etc.)
git add .

# Commit
git commit -m "Initial commit: Scientific Calculator Pro"

# Add your GitHub repo (replace YOUR_USERNAME and REPO_NAME with yours)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Push
git branch -M main
git push -u origin main
```

## 3. Important – Never push these

These are already in `.gitignore` and will **not** be pushed:

- `node_modules/` – Dependencies (others will run `npm install`)
- `.env` – Your local secrets (use `.env.example` as template)
- `data/` – Database files (contains history)
- `*.db` – SQLite files

## 4. Optional – GitHub repo settings

- **Settings → General**: Disable wikis/issues if you don’t need them
- **Settings → Branches**: Add branch protection for `main` if desired

## 5. After pushing

Anyone who clones your repo can run:

```bash
git clone https://github.com/YOUR_USERNAME/REPO_NAME.git
cd REPO_NAME
npm install
cp .env.example .env   # Then edit .env if needed
npm start
```
