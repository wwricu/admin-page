import {PostFileUploadVO, SessionVO} from "@/model/response"
import {LoginRO} from "@/model/request.ts"
import {PostResourceTypeEnum} from "@/model/enum.ts"
import {http} from "@/common.ts"


export const uploadFileAPI = async (postId: number, file: File, fileType: PostResourceTypeEnum) => {
    const {put_url, ...fileUploadVO} = await http.post<PostFileUploadVO>('/post/upload', {
        post_id: postId,
        filename: file.name,
        size: file.size,
        file_type: fileType
    })
    const response = await fetch(put_url, {method: 'PUT', body: file})
    if (!response.ok) {
        throw new Error(`Upload failed (${response.status})`)
    }
    return fileUploadVO
}

export const loginAPI = (loginRO: LoginRO) => {
    return http.postVoid('/login', loginRO)
}

export const logoutAPI = () => {
    return http.get<null>('/logout')
}

export const infoAPI = () => {
    return http.get<SessionVO[]>('/info')
}
