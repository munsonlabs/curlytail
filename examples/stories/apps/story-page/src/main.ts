import { mountStoryPage } from './mount'
import './page.css'

mountStoryPage('#app', { install: import.meta.env.CURLYTAIL_INSTALL })
