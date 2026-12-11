import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import emptyBrief from '../../pages/AIContent/emptyBrief'
import { generateCaptionsAPI, generateDesignAPI, generateScriptAPI } from '../../services/aiService'

const APIS = { captions: generateCaptionsAPI, design: generateDesignAPI, 'video script': generateScriptAPI }

// Runs in the store, not in the page, so it keeps going when the user opens another page
export const generateContent = createAsyncThunk('content/generate', async ({ tab, data }, { rejectWithValue }) => {
  try {
    return await APIS[tab](data)
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Generation failed, please try again')
  }
})

// AI Content page state: brief, chosen tab and results survive leaving the page
const contentSlice = createSlice({
  name: 'content',
  initialState: { brief: emptyBrief, briefId: '', tab: 'captions', duration: '30', results: {}, loading: {}, error: '' },
  reducers: {
    setBrief: (state, action) => { state.brief = action.payload },
    setBriefId: (state, action) => { state.briefId = action.payload },
    setTab: (state, action) => { state.tab = action.payload },
    setDuration: (state, action) => { state.duration = action.payload },
    setError: (state, action) => { state.error = action.payload },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateContent.pending, (state, action) => {
        state.loading[action.meta.arg.tab] = true
        state.error = ''
      })
      .addCase(generateContent.fulfilled, (state, action) => {
        state.loading[action.meta.arg.tab] = false
        state.results[action.meta.arg.tab] = action.payload
      })
      .addCase(generateContent.rejected, (state, action) => {
        state.loading[action.meta.arg.tab] = false
        state.error = action.payload
      })
  },
})

export const { setBrief, setBriefId, setTab, setDuration, setError } = contentSlice.actions
export default contentSlice.reducer
