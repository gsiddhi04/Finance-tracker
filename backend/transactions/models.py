from django.db import models

class Transaction(models.Model):
    amount = models.FloatField()
    type = models.CharField(max_length=10)  # income/expense
    category = models.CharField(max_length=50)
    date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.type} - {self.amount}"
