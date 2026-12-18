import { mountAccountSignIn } from './account-signin'
import { mountDownloadOptions } from './download-options'
import { mountProjectCard } from './project-card'
import './home.css'

const download = document.querySelector<HTMLElement>('[data-lab-download]')
if (download) mountDownloadOptions(download)

const project = document.querySelector<HTMLElement>('[data-project-card]')
if (project) mountProjectCard(project)

const accountDialog = document.querySelector<HTMLDialogElement>('#site-account-dialog')
if (accountDialog) mountAccountSignIn(accountDialog)
