class ReportGenerator:
    def generate(
        self,
        report_type: str,
        data: dict,
        output_path: str
    ):
        print(f'Generating {report_type} report...')

    def generate_compliance_summary(
        self, org_id: str
    ) -> str:
        return 's3://bucket/reports/report.pdf'

report_generator = ReportGenerator()
