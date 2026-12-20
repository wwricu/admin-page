import {PageRequestRO} from "@/model/request.ts"
import {http} from "@/common.ts"
import {PageVO, ShareInfoVO, ShareReadVO} from "@/model/response.ts"

export const shareListAPI = (pageIndex: number, pageSize: number) => {
    const request: PageRequestRO = {page_index: pageIndex, page_size: pageSize}
    return http.post<PageVO<ShareInfoVO>>('/share/list', request)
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
