// 앱 이름은 여기서만 바꾸면 돼요. (index.html 제목, public/manifest.webmanifest 이름도 같이 바꿔 주세요)
export const APP_NAME = '하루결'

// 저장소 키. 버전(v1)은 데이터 구조가 바뀔 때 올려요.
export const STORAGE_KEY = 'harugyeol.data.v1'

export const DEFAULT_AREAS = [
  { id: 'career', name: '커리어', color: '#3B6EA8', hidden: false },
  { id: 'health', name: '건강', color: '#3E9B6B', hidden: false },
  { id: 'rest', name: '휴식', color: '#8E7CC3', hidden: false },
  { id: 'self', name: '자기계발', color: '#D98B3A', hidden: false },
  { id: 'relation', name: '관계·돈', color: '#C75B7A', hidden: false },
]
