# 版本管理与发布

[返回首页](../README.md) · [更新记录](../CHANGELOG.md) · [部署指南](deployment.md)

前端使用独立的 `master` 分支和带注释的版本标签。完整项目通过 `git subtree split` 导出 `frontend/` 的历史。独立仓库根目录直接包含 `package.json`、`src/`、`tests/` 和 `.github/workflows/ci.yml`。

## 首次推送

以下示例使用 GitHub 仓库名 `Chuan81/Secgo-Mall-Frontend`。如采用其他名称，在配置远程时替换地址。准备一个空的前端远程仓库，避免远程自动生成的 README、许可文件或初始提交造成历史分叉。

**在独立前端仓库执行**。先核对顶层目录、分支、远程地址和标签。完整项目的 `origin` 指向后端仓库，在那里执行默认推送可能上传整个项目。

```sh
git rev-parse --show-toplevel
git status --short --branch
git remote -v
git log --oneline --decorate -5
git ls-tree --name-only HEAD
git tag -n
git diff --exit-code v0.1.0 HEAD
npm ci
npm run check
```

如果还没有 `origin`，执行 `git remote add origin https://github.com/Chuan81/Secgo-Mall-Frontend.git`。已有 `origin` 时核对它的推送地址。仅在确认当前目录为独立前端且目标有误时使用 `git remote set-url origin <前端仓库地址>`。

```sh
git remote get-url --push origin
git ls-remote --heads --tags origin
git push --dry-run --atomic origin master refs/tags/v0.1.0
```

首次推送前确认远程为空、工作区干净，且标签和分支指向同一提交。若有既存历史，先拉取并比较差异。确认预演只包含前端分支和预期标签后再执行以下实际推送。

```sh
git push --atomic -u origin master refs/tags/v0.1.0
git ls-remote origin refs/heads/master 'refs/tags/v0.1.0^{}'
```

两行输出应指向相同的提交。随后检查 GitHub Actions 的分支和标签构建。工作流仅执行检查和镜像构建，不发布 npm 包或容器镜像。

## 后续同步

如果继续在完整项目中开发，以 `frontend/` 为改动来源，保持单向同步。先在该目录执行测试和构建，再回到完整项目根目录，仅提交核对过的前端文件。

```sh
git status --short -- frontend
git add -- frontend
git diff --cached --check -- frontend
git diff --cached --stat -- frontend
git commit --only -m "feat(frontend): describe the change" -- frontend
git subtree split --prefix=frontend --branch frontend-release
git diff --exit-code HEAD:frontend frontend-release
```

在独立仓库拉取本地拆分分支。下面假定两个仓库的目录互为同级。

```sh
git switch master
git fetch --no-tags ../Secgo-Mall-Full refs/heads/frontend-release
git merge --ff-only FETCH_HEAD
npm ci
npm run check
```

若无法快进，先用 `git log --left-right --oneline master...FETCH_HEAD` 检查两边的独立提交，协调变更后重新导出。不要强推覆盖已发布历史。如果已将开发全部迁移到独立仓库，可以直接在该仓库开发、测试和提交，跳过拆分步骤。

## 版本升级

1. 按变更范围选择版本号。兼容修复递增修订号，新功能递增次版本号，破坏性变更在更新记录中说明迁移方法。
2. 在开发来源的前端目录执行 `npm version patch --no-git-tag-version`，或按需要使用 `minor`、`major`。检查 `package.json` 和 `package-lock.json`，更新 [CHANGELOG.md](../CHANGELOG.md) 并提交。如从完整项目开发，先完成上面的同步。
3. 在独立仓库运行 `npm run check`，核对 `npm pkg get version`、`git status` 和待发布差异。以 0.1.1 为例，执行 `git tag -a v0.1.1 -m "Secgo-Mall Frontend 0.1.1"`。
4. 将首次推送命令中的版本替换为新版本，依次预演、推送和核验。保留已发布标签。需要回滚部署时，从已验证的旧标签重新构建，并使用该版本对应的公开 API 配置。
