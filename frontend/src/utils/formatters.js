export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric', month: 'short', day: 'numeric'
  })
}

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR'
  }).format(amount)
}

export const getSeverityColor = (severity) => {
  const colors = {
    Low: 'green', Medium: 'yellow',
    High: 'orange', Critical: 'red'
  }
  return colors[severity] || 'gray'
}
