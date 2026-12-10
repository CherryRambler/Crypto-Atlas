import { Router } from 'express'
import * as alertsService from '../services/alertsService.js'

const router = Router()

/**
 * Every alerts route belongs to the browser that sends the X-Client-Id
 * header; a client never sees or changes another client's alerts.
 */
router.use((req, _res, next) => {
  try {
    const clientId = req.get('X-Client-Id')
    alertsService.assertClientId(clientId)
    req.clientId = clientId
    next()
  } catch (error) {
    next(error)
  }
})

/**
 * GET /api/alerts
 * List this client's alerts, including whether each has triggered.
 */
router.get('/', async (req, res, next) => {
  try {
    res.json(await alertsService.getAlerts(req.clientId))
  } catch (error) {
    next(error)
  }
})

/**
 * POST /api/alerts
 * Body: { coinId, coinSymbol, type, value }
 */
router.post('/', async (req, res, next) => {
  try {
    const alert = await alertsService.createAlert(req.clientId, req.body)
    res.status(201).json(alert)
  } catch (error) {
    next(error)
  }
})

/**
 * POST /api/alerts/:id/rearm
 * Start watching a triggered alert again.
 */
router.post('/:id/rearm', async (req, res, next) => {
  try {
    const alert = await alertsService.rearmAlert(req.clientId, req.params.id)
    if (!alert) return res.status(404).json({ error: 'Alert not found' })
    res.json(alert)
  } catch (error) {
    next(error)
  }
})

/**
 * DELETE /api/alerts/:id
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const success = await alertsService.deleteAlert(req.clientId, req.params.id)
    if (!success) return res.status(404).json({ error: 'Alert not found' })
    res.json({ success: true })
  } catch (error) {
    next(error)
  }
})

export default router
