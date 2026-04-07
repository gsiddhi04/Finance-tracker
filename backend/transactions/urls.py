from django.urls import path
from .views import transaction_list_create

urlpatterns = [
    path('transactions/', transaction_list_create, name='transaction-list-create'),
]