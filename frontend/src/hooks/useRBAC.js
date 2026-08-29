import { useAuth } from '../context/AuthContext'

export function useRBAC() {
  const { user } = useAuth()

  const canAccess = (feature) => {
    const featureRoles = {
      admin_panel:       ['super_admin'],
      risk_scoring:      ['super_admin', 'compliance_head', 'risk_analyst'],
      anomaly_detection: ['super_admin', 'compliance_head', 'risk_analyst'],
      audit_trail:       ['super_admin', 'compliance_head', 'auditor'],
      qa_chat:           ['super_admin', 'compliance_head', 'risk_analyst', 'auditor'],
      dashboard:         ['super_admin', 'compliance_head', 'risk_analyst', 'auditor', 'viewer'],
    }
    return featureRoles[feature]?.includes(user?.role) ?? false
  }

  return { canAccess, role: user?.role }
}
