import {http} from "@/common.ts"
import {ShareInfoVO, ShareReadVO} from "@/model/response.ts"

export const shareListAPI = () => {
    return http.get<ShareInfoVO[]>('/share/list')
}

export const shareReadAPI = (key: string) => {
    return http.post<ShareReadVO>(`/share/${key}`, {})
}

export const shareDownloadAPI = (key: string) => {
    return shareReadAPI(key).then(({url}) => {
        if (url !== null) {
            location.href = url
        }
    })
}

export const shareDeleteAPI = (key: string) => {
    return http.deleteVoid(`/share/${key}`)
}
